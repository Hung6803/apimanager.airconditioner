"""
Admin API router for AC Management System.
"""
from ninja import Router
from ninja.pagination import paginate
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db.models import Sum, F
from datetime import date
from apps.users.models import User, UserRole, StaffProfile
from apps.orders.models import Order, OrderStatus
from apps.scheduling.models import Job, LeaveRequest, LeaveRequestStatus, JobStatus
from ..schemas.admin_schemas import (
    StaffSuggestionSchema,
    JobAssignSchema,
    JobCreateSchema,
    JobUpdateSchema,
    JobAdminSchema,
    LeaveReviewSchema,
    LeaveAdminSchema,
    StaffCreateSchema,
    StaffListSchema,
    FinancialSummarySchema,
    OrderFinanceSchema,
)
from ..schemas.auth_schemas import MessageSchema, ErrorSchema
from ..permissions import AdminAuth
from services.scheduling_service import SchedulingService

router = Router(tags=["admin"], auth=AdminAuth())


# === Scheduling ===
@router.get("/scheduling/suggestions", response=list[StaffSuggestionSchema])
def get_staff_suggestions(
    request,
    target_date: date,
    service_types: str,
    district: str,
):
    """
    Get ranked staff suggestions for job assignment.

    Args:
        target_date: Date of the job
        service_types: Comma-separated list of required skills
        district: Customer district
    """
    types_list = [t.strip() for t in service_types.split(",") if t.strip()]
    suggestions = SchedulingService.get_staff_suggestions(
        target_date, types_list, district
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
    qs = Job.objects.filter(is_active=True).select_related("order", "assigned_staff")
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
    """Create job from order."""
    order = get_object_or_404(Order, id=payload.order_id)
    job = Job.objects.create(
        order=order,
        scheduled_date=payload.scheduled_date,
        scheduled_time=payload.scheduled_time,
        estimated_duration_mins=payload.estimated_duration_mins,
        base_payment=payload.base_payment,
    )
    order.status = OrderStatus.SCHEDULED
    order.scheduled_date = payload.scheduled_date
    order.save()
    return 201, {"id": str(job.id), "message": "Job created"}


@router.post("/jobs/{job_id}/assign", response={200: MessageSchema, 400: ErrorSchema})
def assign_job(request, job_id: str, payload: JobAssignSchema):
    """Manually assign staff to job."""
    job = get_object_or_404(Job, id=job_id)
    staff = get_object_or_404(User, id=payload.staff_id, role=UserRole.STAFF)
    job.assigned_staff = staff
    job.status = JobStatus.ASSIGNED
    job.save()
    return {"message": f"Job assigned to {staff.get_full_name() or staff.username}"}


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
    return result


# === Leave Management ===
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
    qs = User.objects.filter(
        role=UserRole.STAFF, is_active=True
    ).select_related("staff_profile")
    if available_only:
        qs = qs.filter(staff_profile__is_available=True)

    today = timezone.now().date()
    result = []
    for staff in qs:
        jobs_today = Job.objects.filter(
            assigned_staff=staff,
            scheduled_date=today,
            status__in=[JobStatus.ASSIGNED, JobStatus.ACCEPTED, JobStatus.IN_PROGRESS],
        ).count()
        result.append(
            {
                "id": str(staff.id),
                "username": staff.username,
                "full_name": staff.get_full_name() or staff.username,
                "employee_code": staff.staff_profile.employee_code,
                "skills": staff.staff_profile.skills,
                "is_available": staff.staff_profile.is_available,
                "jobs_today": jobs_today,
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
    orders = Order.objects.filter(
        created_at__year=year,
        created_at__month=month,
        is_active=True,
    )
    jobs = Job.objects.filter(
        completed_at__year=year,
        completed_at__month=month,
        status=JobStatus.COMPLETED,
    )

    revenue = orders.filter(payment_status="paid").aggregate(
        total=Sum("total")
    )["total"] or 0

    staff_payments = jobs.aggregate(
        total=Sum(F("base_payment") + F("bonus_payment"))
    )["total"] or 0

    return {
        "period": f"{year}-{month:02d}",
        "total_revenue": revenue,
        "total_staff_payments": staff_payments,
        "orders_completed": orders.filter(status=OrderStatus.COMPLETED).count(),
        "orders_pending": orders.filter(
            status__in=[OrderStatus.PENDING, OrderStatus.CONFIRMED]
        ).count(),
    }


@router.get("/finance/orders", response=list[OrderFinanceSchema])
@paginate
def list_orders_finance(request, year: int, month: int, payment_status: str = None):
    """List orders for financial review."""
    qs = Order.objects.filter(created_at__year=year, created_at__month=month)
    if payment_status:
        qs = qs.filter(payment_status=payment_status)
    return qs
