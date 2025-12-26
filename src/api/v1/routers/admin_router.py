"""
Admin API router for AC Management System.
"""
from ninja import Router
from ninja.pagination import paginate
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db.models import Sum, F, Q, Exists, OuterRef
from django.core.cache import cache
from django.http import JsonResponse
from datetime import date
from decimal import Decimal
from functools import wraps
from apps.users.models import User, UserRole, StaffProfile
from apps.orders.models import Order, OrderStatus
from apps.scheduling.models import Job, LeaveRequest, LeaveRequestStatus, JobStatus
from ..schemas.admin_schemas import (
    StaffSuggestionSchema,
    JobAssignSchema,
    JobCreateSchema,
    JobUpdateSchema,
    JobAdminSchema,
    AdminOrderSchema,
    LeaveReviewSchema,
    LeaveAdminSchema,
    LeaveCountsSchema,
    StaffCreateSchema,
    StaffListSchema,
    FinancialSummarySchema,
    OrderFinanceSchema,
    ServiceSchema,
    ServiceCreateSchema,
    ServiceUpdateSchema,
    SkillSchema,
    SkillCreateSchema,
    SkillUpdateSchema,
    AdminDashboardStatsSchema,
    StaffDetailSchema,
    StaffUpdateSchema,
)
from apps.products.models import Service, Skill
from ..schemas.auth_schemas import MessageSchema, ErrorSchema
from ..permissions import AdminAuth
from services.scheduling_service import SchedulingService

router = Router(tags=["admin"], auth=AdminAuth())


# Rate limiting decorator
def rate_limit(max_requests=60, window=60):
    """
    Rate limiting decorator using Django cache.
    Args:
        max_requests: Maximum requests allowed
        window: Time window in seconds
    """
    def decorator(func):
        @wraps(func)
        def wrapper(request, *args, **kwargs):
            # Get client IP
            ip = request.META.get('HTTP_X_FORWARDED_FOR', '').split(',')[0] or \
                 request.META.get('REMOTE_ADDR', '')

            # Create cache key
            cache_key = f"rate_limit:{func.__name__}:{ip}"

            # Get current request count
            requests = cache.get(cache_key, 0)

            if requests >= max_requests:
                return JsonResponse(
                    {"error": f"Rate limit exceeded. Max {max_requests} requests per {window} seconds."},
                    status=429
                )

            # Increment counter
            cache.set(cache_key, requests + 1, window)

            return func(request, *args, **kwargs)
        return wrapper
    return decorator


# === Scheduling ===
@router.get("/scheduling/suggestions", response=list[StaffSuggestionSchema])
def get_staff_suggestions(
    request,
    target_date: date,
    service_types: str,  # Kept for backward compatibility, actually skill names
    district: str,
):
    """
    Get ranked staff suggestions for job assignment.

    Args:
        target_date: Date of the job
        service_types: Comma-separated list of skill names
        district: Customer district
    """
    skill_names = [t.strip() for t in service_types.split(",") if t.strip()]
    suggestions = SchedulingService.get_staff_suggestions(
        target_date, skill_names, district
    )
    return [
        {
            "staff_id": s.staff_id,
            "staff_name": s.staff_name,
            "score": s.score,
            "reasons": s.reasons,
            "warnings": s.warnings,
        }
        for s in suggestions
    ]


@router.get("/jobs", response=list[JobAdminSchema])
@paginate
def list_jobs(
    request,
    status: str = None,
    date_from: date = None,
    date_to: date = None,
    unassigned: bool = False,
):
    """List jobs with optional filters."""
    qs = (
        Job.objects.filter(is_active=True)
        .select_related("order__customer", "assigned_staff")
        .prefetch_related("order__items__service", "order__items__product")
    )
    if status:
        qs = qs.filter(status=status)
    if date_from:
        qs = qs.filter(scheduled_date__gte=date_from)
    if date_to:
        qs = qs.filter(scheduled_date__lte=date_to)
    if unassigned:
        qs = qs.filter(assigned_staff__isnull=True)
    return qs


@router.post("/jobs", response={201: dict, 400: ErrorSchema})
def create_job(request, payload: JobCreateSchema):
    """Create job from order with mandatory staff assignment."""
    order = get_object_or_404(Order, id=payload.order_id)
    staff = get_object_or_404(User, id=payload.assigned_staff_id, role=UserRole.STAFF)
    job = Job.objects.create(
        order=order,
        scheduled_date=payload.scheduled_date,
        scheduled_time=payload.scheduled_time,
        estimated_duration_mins=payload.estimated_duration_mins,
        base_payment=payload.base_payment,
        assigned_staff=staff,
        status=JobStatus.ASSIGNED,
    )
    order.status = OrderStatus.SCHEDULED
    order.scheduled_date = payload.scheduled_date
    order.save()
    return 201, {"id": str(job.id), "message": f"Job created and assigned to {staff.get_full_name() or staff.username}"}


@router.post("/jobs/{job_id}/assign", response={200: MessageSchema, 400: ErrorSchema})
def assign_job(request, job_id: str, payload: JobAssignSchema):
    """Manually assign staff to job."""
    job = get_object_or_404(Job, id=job_id)
    staff = get_object_or_404(User, id=payload.staff_id, role=UserRole.STAFF)
    job.assigned_staff = staff
    job.status = JobStatus.ASSIGNED
    job.save()
    return {"message": f"Job assigned to {staff.get_full_name() or staff.username}"}


@router.get("/jobs/{job_id}/suggestions", response=list[StaffSuggestionSchema])
def get_job_suggestions(request, job_id: str):
    """Get staff suggestions for an existing job based on service skills."""
    job = get_object_or_404(
        Job.objects.select_related("order").prefetch_related(
            "order__items__service__skills"
        ),
        id=job_id,
    )
    # Extract skill names from Service.skills M2M relationship
    required_skills = []
    for item in job.order.items.all():
        if item.service:
            skill_names = list(
                item.service.skills.filter(is_active=True).values_list("name", flat=True)
            )
            required_skills.extend(skill_names)
    # Remove duplicates
    required_skills = list(set(required_skills))

    suggestions = SchedulingService.get_staff_suggestions(
        target_date=job.scheduled_date,
        required_skills=required_skills,
        district=job.order.district,
    )
    return [
        {
            "staff_id": s.staff_id,
            "staff_name": s.staff_name,
            "score": s.score,
            "reasons": s.reasons,
            "warnings": s.warnings,
        }
        for s in suggestions
    ]


@router.patch("/jobs/{job_id}", response={200: MessageSchema})
def update_job(request, job_id: str, payload: JobUpdateSchema):
    """Update job details."""
    job = get_object_or_404(Job, id=job_id)
    for field, value in payload.dict(exclude_unset=True).items():
        if field == "assigned_staff_id" and value:
            job.assigned_staff_id = value
        elif value is not None:
            setattr(job, field, value)
    job.save()
    return {"message": "Job updated"}


@router.get("/orders/manage", response=list[AdminOrderSchema])
@paginate
def list_customer_orders(
    request,
    status: str = None,
    preferred_date: date | None = None,
    search: str = None,
    has_job: bool | None = None,
):
    """List customer orders for job creation workflow."""
    qs = Order.objects.filter(is_active=True).prefetch_related("items__service")
    if status:
        qs = qs.filter(status=status)
    if preferred_date:
        qs = qs.filter(preferred_date=preferred_date)
    if search:
        # Sanitize search input: strip whitespace, limit length
        search_clean = search.strip()[:100]
        if search_clean:
            qs = qs.filter(
                Q(order_number__icontains=search_clean)
                | Q(customer__username__icontains=search_clean)
                | Q(customer__phone__icontains=search_clean)
                | Q(address__icontains=search_clean)
            )

    jobs_exists = Job.objects.filter(order_id=OuterRef("pk"), is_active=True)
    qs = qs.annotate(has_job=Exists(jobs_exists))

    if has_job is True:
        qs = qs.filter(has_job=True)
    elif has_job is False:
        qs = qs.filter(has_job=False)

    return qs.order_by("-created_at")


@router.post("/scheduling/auto-assign", response=dict)
def auto_assign_jobs(request, date_from: date, date_to: date):
    """Auto-assign unassigned jobs in date range."""
    jobs = Job.objects.filter(
        assigned_staff__isnull=True,
        scheduled_date__gte=date_from,
        scheduled_date__lte=date_to,
        is_active=True,
    ).select_related("order")
    result = SchedulingService.auto_assign_jobs(list(jobs))
    return {
        "assigned": result.get("assigned", []),
        "unassigned": result.get("unassigned", []),
        "assigned_count": len(result.get("assigned", [])),
    }


# === Leave Management ===
@router.get("/leave-requests/counts", response=LeaveCountsSchema)
def get_leave_counts(request):
    """Get leave request counts by status."""
    from django.db.models import Count, Q
    counts = LeaveRequest.objects.aggregate(
        pending=Count("id", filter=Q(status=LeaveRequestStatus.PENDING)),
        approved=Count("id", filter=Q(status=LeaveRequestStatus.APPROVED)),
        rejected=Count("id", filter=Q(status=LeaveRequestStatus.REJECTED)),
        total=Count("id"),
    )
    return counts


@router.get("/leave-requests", response=list[LeaveAdminSchema])
@paginate
def list_leave_requests(request, status: str = None):
    """List leave requests for review."""
    qs = LeaveRequest.objects.select_related("staff")
    if status:
        qs = qs.filter(status=status)
    return qs


@router.post(
    "/leave-requests/{leave_id}/review",
    response={200: MessageSchema, 400: ErrorSchema},
)
def review_leave_request(request, leave_id: str, payload: LeaveReviewSchema):
    """Approve or reject leave request."""
    leave = get_object_or_404(LeaveRequest, id=leave_id)
    if leave.status != LeaveRequestStatus.PENDING:
        return 400, {"error": "Request already reviewed"}
    if payload.status not in ["approved", "rejected"]:
        return 400, {"error": "Status must be 'approved' or 'rejected'"}
    leave.status = payload.status
    leave.review_notes = payload.review_notes
    leave.reviewed_by = request.auth
    leave.reviewed_at = timezone.now()
    leave.save()
    return {"message": f"Leave request {payload.status}"}


# === Staff Management ===
@router.get("/staff", response=list[StaffListSchema])
def list_staff(request, available_only: bool = False):
    """List all staff members."""
    from django.db.models import Count, Case, When, IntegerField

    today = timezone.now().date()

    # Optimize with annotate to avoid N+1 query
    qs = User.objects.filter(
        role=UserRole.STAFF, is_active=True
    ).select_related("staff_profile").annotate(
        jobs_today_count=Count(
            Case(
                When(
                    assigned_jobs__scheduled_date=today,
                    assigned_jobs__status__in=[JobStatus.PENDING, JobStatus.ASSIGNED, JobStatus.ACCEPTED, JobStatus.IN_PROGRESS],
                    assigned_jobs__is_active=True,
                    then=1
                ),
                output_field=IntegerField()
            )
        )
    )

    if available_only:
        qs = qs.filter(staff_profile__is_available=True)

    result = []
    for staff in qs:
        result.append(
            {
                "id": str(staff.id),
                "username": staff.username,
                "full_name": staff.get_full_name() or staff.username,
                "employee_code": staff.staff_profile.employee_code,
                "skills": staff.staff_profile.skills,
                "is_available": staff.staff_profile.is_available,
                "jobs_today": staff.jobs_today_count,
            }
        )
    return result


@router.post("/staff", response={201: dict, 400: ErrorSchema})
def create_staff(request, payload: StaffCreateSchema):
    """Create new staff member."""
    if User.objects.filter(username=payload.username).exists():
        return 400, {"error": "Username already exists"}
    if StaffProfile.objects.filter(employee_code=payload.employee_code).exists():
        return 400, {"error": "Employee code already exists"}

    user = User.objects.create_user(
        username=payload.username,
        password=payload.password,
        first_name=payload.first_name,
        last_name=payload.last_name,
        phone=payload.phone,
        role=UserRole.STAFF,
    )
    StaffProfile.objects.create(
        user=user,
        employee_code=payload.employee_code,
        skills=payload.skills,
        max_daily_jobs=payload.max_daily_jobs,
    )
    return 201, {"id": str(user.id), "message": "Staff created"}


# === Financial ===
@router.get("/finance/summary", response=FinancialSummarySchema)
def get_financial_summary(request, year: int, month: int):
    """Get monthly financial summary."""
    from django.db.models import Count
    from django.db.models.functions import TruncDate
    from collections import defaultdict
    import calendar

    # Get completed orders for this month
    completed_orders = Order.objects.filter(
        status=OrderStatus.COMPLETED,
        is_active=True,
    ).filter(
        jobs__completed_at__year=year,
        jobs__completed_at__month=month,
        jobs__status=JobStatus.COMPLETED,
    ).distinct()

    # Calculate totals
    total_revenue = completed_orders.aggregate(total=Sum("total"))["total"] or Decimal('0')
    completed_count = completed_orders.count()
    avg_order_value = total_revenue / completed_count if completed_count > 0 else Decimal('0')

    # Revenue by service
    revenue_by_service = []
    service_revenue = defaultdict(Decimal)
    for order in completed_orders.prefetch_related("items__service", "items__product"):
        for item in order.items.all():
            service_name = item.service.name if item.service else (
                item.product.name if item.product else "Khác"
            )
            service_revenue[service_name] += item.total_price

    for service_name, revenue in sorted(service_revenue.items(), key=lambda x: x[1], reverse=True):
        revenue_by_service.append({"service_name": service_name, "revenue": revenue})

    top_service = revenue_by_service[0]["service_name"] if revenue_by_service else None

    # Daily stats
    daily_stats = []
    num_days = calendar.monthrange(year, month)[1]
    jobs_by_date = Job.objects.filter(
        completed_at__year=year,
        completed_at__month=month,
        status=JobStatus.COMPLETED,
    ).annotate(date=TruncDate("completed_at")).values("date").annotate(
        count=Count("id")
    )
    jobs_map = {j["date"]: j["count"] for j in jobs_by_date}

    orders_by_date = completed_orders.annotate(
        date=TruncDate("jobs__completed_at")
    ).values("date").annotate(
        revenue=Sum("total")
    )
    revenue_map = {o["date"]: o["revenue"] for o in orders_by_date if o["date"]}

    for day in range(1, num_days + 1):
        from datetime import date as date_type
        d = date_type(year, month, day)
        daily_stats.append({
            "date": d.isoformat(),
            "revenue": revenue_map.get(d, Decimal('0')),
            "orders": jobs_map.get(d, 0),
        })

    return {
        "total_revenue": total_revenue,
        "completed_orders": completed_count,
        "average_order_value": avg_order_value,
        "top_service": top_service,
        "revenue_by_service": revenue_by_service,
        "daily_stats": daily_stats,
    }


@router.get("/finance/orders", response=list[OrderFinanceSchema])
@paginate
def list_orders_finance(request, year: int, month: int, payment_status: str = None):
    """List orders for financial review."""
    qs = Order.objects.filter(
        created_at__year=year,
        created_at__month=month,
        is_active=True,
    ).select_related("customer").prefetch_related(
        "items__service", "items__product", "jobs"
    )
    if payment_status:
        qs = qs.filter(payment_status=payment_status)
    return qs


# === Services ===
@router.get("/services", response=list[ServiceSchema])
def list_services(request):
    """List all services (for staff skill selection)."""
    return Service.objects.filter(is_active=True)


@router.post("/services", response={201: ServiceSchema, 400: ErrorSchema})
def create_service(request, payload: ServiceCreateSchema):
    """Create a new service with skills."""
    if Service.objects.filter(name=payload.name, is_active=True).exists():
        return 400, {"error": "Service with this name already exists"}
    service = Service.objects.create(
        name=payload.name,
        service_type=payload.service_type,
        description=payload.description,
        base_price=payload.base_price,
        estimated_duration_mins=payload.estimated_duration_mins,
    )
    # Add skills if provided
    if payload.skill_ids:
        skills = Skill.objects.filter(id__in=payload.skill_ids, is_active=True)
        service.skills.set(skills)
    return 201, service


@router.get("/services/{service_id}", response={200: ServiceSchema, 404: ErrorSchema})
def get_service(request, service_id: str):
    """Get a service by ID."""
    service = get_object_or_404(Service, id=service_id, is_active=True)
    return service


@router.patch("/services/{service_id}", response={200: ServiceSchema, 400: ErrorSchema})
def update_service(request, service_id: str, payload: ServiceUpdateSchema):
    """Update a service with skills."""
    service = get_object_or_404(Service, id=service_id, is_active=True)
    update_data = payload.dict(exclude_unset=True)

    # Handle skill_ids separately (M2M relationship)
    skill_ids = update_data.pop("skill_ids", None)
    if skill_ids is not None:
        skills = Skill.objects.filter(id__in=skill_ids, is_active=True)
        service.skills.set(skills)

    # Update other fields
    for field, value in update_data.items():
        if value is not None:
            setattr(service, field, value)
    service.save()
    return service


@router.delete("/services/{service_id}", response={200: MessageSchema, 404: ErrorSchema})
def delete_service(request, service_id: str):
    """Soft delete a service."""
    service = get_object_or_404(Service, id=service_id, is_active=True)
    service.is_active = False
    service.save()
    return {"message": "Service deleted"}


# === Skills ===
@router.get("/skills", response=list[SkillSchema])
def list_skills(request):
    """List all skills (for staff skill assignment)."""
    return Skill.objects.filter(is_active=True)


@router.post("/skills", response={201: SkillSchema, 400: ErrorSchema})
def create_skill(request, payload: SkillCreateSchema):
    """Create a new skill."""
    if Skill.objects.filter(name=payload.name, is_active=True).exists():
        return 400, {"error": "Skill with this name already exists"}
    skill = Skill.objects.create(
        name=payload.name,
        description=payload.description,
    )
    return 201, skill


@router.get("/skills/{skill_id}", response={200: SkillSchema, 404: ErrorSchema})
def get_skill(request, skill_id: str):
    """Get a skill by ID."""
    skill = get_object_or_404(Skill, id=skill_id, is_active=True)
    return skill


@router.patch("/skills/{skill_id}", response={200: SkillSchema, 400: ErrorSchema})
def update_skill(request, skill_id: str, payload: SkillUpdateSchema):
    """Update a skill."""
    skill = get_object_or_404(Skill, id=skill_id, is_active=True)
    for field, value in payload.dict(exclude_unset=True).items():
        if value is not None:
            setattr(skill, field, value)
    skill.save()
    return skill


@router.delete("/skills/{skill_id}", response={200: MessageSchema, 404: ErrorSchema})
def delete_skill(request, skill_id: str):
    """Soft delete a skill."""
    skill = get_object_or_404(Skill, id=skill_id, is_active=True)
    skill.is_active = False
    skill.save()
    return {"message": "Skill deleted"}


# === Dashboard ===
@router.get("/dashboard/stats", response=AdminDashboardStatsSchema)
@rate_limit(max_requests=60, window=60)  # 60 requests per minute
def get_dashboard_stats(request):
    """Get admin dashboard statistics."""
    from datetime import timedelta

    today = timezone.now().date()
    week_ago = today - timedelta(days=7)

    # Count jobs by status
    jobs_pending = Job.objects.filter(
        status=JobStatus.ASSIGNED,
        is_active=True
    ).count()

    jobs_today = Job.objects.filter(
        scheduled_date=today,
        is_active=True
    ).count()

    # Count orders
    orders_pending = Order.objects.filter(
        status__in=[OrderStatus.PENDING, OrderStatus.CONFIRMED],
        is_active=True
    ).count()

    orders_this_week = Order.objects.filter(
        created_at__date__gte=week_ago,
        is_active=True
    ).count()

    # Staff stats
    staff_available = User.objects.filter(
        role=UserRole.STAFF,
        is_active=True,
        staff_profile__is_available=True
    ).count()

    staff_total = User.objects.filter(
        role=UserRole.STAFF,
        is_active=True
    ).count()

    # Leave requests pending
    leave_pending = LeaveRequest.objects.filter(
        status=LeaveRequestStatus.PENDING
    ).count()

    return {
        "jobs_pending": jobs_pending,
        "jobs_today": jobs_today,
        "orders_pending": orders_pending,
        "orders_this_week": orders_this_week,
        "staff_available": staff_available,
        "staff_total": staff_total,
        "leave_requests_pending": leave_pending,
    }


# === Staff Management (Additional CRUD) ===
@router.get("/staff/{staff_id}", response={200: StaffDetailSchema, 404: ErrorSchema})
def get_staff_detail(request, staff_id: str):
    """Get detailed staff information."""
    staff = get_object_or_404(
        User.objects.select_related('staff_profile'),
        id=staff_id,
        role=UserRole.STAFF,
        is_active=True
    )

    profile = staff.staff_profile

    # Get job statistics
    today = timezone.now().date()

    jobs_total = Job.objects.filter(
        assigned_staff=staff,
        is_active=True
    ).count()

    jobs_completed = Job.objects.filter(
        assigned_staff=staff,
        status=JobStatus.COMPLETED,
        is_active=True
    ).count()

    jobs_today = Job.objects.filter(
        assigned_staff=staff,
        scheduled_date=today,
        is_active=True
    ).count()

    return {
        "id": str(staff.id),
        "username": staff.username,
        "first_name": staff.first_name,
        "last_name": staff.last_name,
        "phone": staff.phone,
        "email": staff.email,
        "employee_code": profile.employee_code,
        "skills": profile.skills,
        "is_available": profile.is_available,
        "max_daily_jobs": profile.max_daily_jobs,
        "jobs_total": jobs_total,
        "jobs_completed": jobs_completed,
        "jobs_today": jobs_today,
        "created_at": staff.date_joined,
    }


@router.put("/staff/{staff_id}", response={200: MessageSchema, 400: ErrorSchema, 404: ErrorSchema})
def update_staff(request, staff_id: str, payload: StaffUpdateSchema):
    """Update staff member information."""
    staff = get_object_or_404(User, id=staff_id, role=UserRole.STAFF, is_active=True)
    profile = staff.staff_profile

    # Update user fields with proper validation
    if payload.first_name is not None:
        if not payload.first_name.strip():
            return 400, {"error": "First name cannot be empty"}
        staff.first_name = payload.first_name.strip()

    if payload.last_name is not None:
        if not payload.last_name.strip():
            return 400, {"error": "Last name cannot be empty"}
        staff.last_name = payload.last_name.strip()

    if payload.phone is not None:
        if not payload.phone.strip():
            return 400, {"error": "Phone cannot be empty"}
        staff.phone = payload.phone.strip()

    if payload.email is not None:
        if not payload.email.strip():
            return 400, {"error": "Email cannot be empty"}
        staff.email = payload.email.strip()

    if payload.username is not None:
        if not payload.username.strip():
            return 400, {"error": "Username cannot be empty"}
        username_clean = payload.username.strip()
        if User.objects.filter(username=username_clean).exclude(id=staff_id).exists():
            return 400, {"error": "Username already exists"}
        staff.username = username_clean

    # Update password if provided
    if payload.password is not None:
        if not payload.password or len(payload.password) < 6:
            return 400, {"error": "Password must be at least 6 characters"}
        staff.set_password(payload.password)

    staff.save()

    # Update profile fields with proper validation
    if payload.employee_code is not None:
        if not payload.employee_code.strip():
            return 400, {"error": "Employee code cannot be empty"}
        employee_code_clean = payload.employee_code.strip()
        if StaffProfile.objects.filter(employee_code=employee_code_clean).exclude(user_id=staff_id).exists():
            return 400, {"error": "Employee code already exists"}
        profile.employee_code = employee_code_clean

    if payload.skills is not None:
        profile.skills = payload.skills

    if payload.max_daily_jobs is not None:
        if payload.max_daily_jobs < 1:
            return 400, {"error": "Max daily jobs must be at least 1"}
        profile.max_daily_jobs = payload.max_daily_jobs

    if payload.is_available is not None:
        profile.is_available = payload.is_available

    profile.save()

    return {"message": "Staff updated successfully"}


@router.delete("/staff/{staff_id}", response={200: MessageSchema, 400: ErrorSchema, 404: ErrorSchema})
def delete_staff(request, staff_id: str):
    """Soft delete staff member (set is_active=False)."""
    staff = get_object_or_404(User, id=staff_id, role=UserRole.STAFF, is_active=True)

    # Check for active jobs
    active_jobs = Job.objects.filter(
        assigned_staff=staff,
        status__in=[JobStatus.PENDING, JobStatus.ASSIGNED, JobStatus.ACCEPTED, JobStatus.IN_PROGRESS],
        is_active=True
    ).count()

    if active_jobs > 0:
        return 400, {
            "error": f"Cannot delete staff with {active_jobs} active job(s). Reassign or complete jobs first."
        }

    # Soft delete
    staff.is_active = False
    staff.save()

    return {"message": f"Staff {staff.get_full_name() or staff.username} deleted successfully"}
