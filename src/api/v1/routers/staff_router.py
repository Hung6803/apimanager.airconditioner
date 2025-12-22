"""
Staff API router for AC Management System.
"""
from ninja import Router
from ninja.pagination import paginate
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db.models import Sum, F, Value
from django.db.models.functions import Coalesce
from decimal import Decimal
from datetime import date
from apps.scheduling.models import (
    Job,
    JobStatus,
    LeaveRequest,
    LeaveRequestStatus,
    JobSwapRequest,
    SwapRequestStatus,
)
from apps.users.models import StaffProfile
from apps.orders.models import OrderStatus
from ..schemas.staff_schemas import (
    JobListSchema,
    JobDetailSchema,
    JobTransferSchema,
    JobCompleteSchema,
    LeaveRequestCreateSchema,
    LeaveRequestSchema,
    SwapRequestSchema,
    StaffProfileSchema,
    SalaryReportSchema,
    StaffStatsSchema,
)
from ..schemas.auth_schemas import MessageSchema, ErrorSchema
from ..permissions import StaffAuth

router = Router(tags=["staff"], auth=StaffAuth())


# === Profile ===
@router.get("/profile", response=StaffProfileSchema)
def get_profile(request):
    """Get staff profile."""
    profile = get_object_or_404(StaffProfile, user=request.auth)
    return {
        "id": str(request.auth.id),
        "employee_code": profile.employee_code,
        "name": request.auth.get_full_name() or request.auth.username,
        "skills": profile.skills,
        "is_available": profile.is_available,
        "max_daily_jobs": profile.max_daily_jobs,
    }


@router.get("/stats", response=StaffStatsSchema)
def get_staff_stats(request):
    """Get staff dashboard statistics."""
    from datetime import timedelta

    today = timezone.now().date()
    week_start = today - timedelta(days=today.weekday())
    month_start = today.replace(day=1)

    # Jobs assigned to this staff
    jobs_today = Job.objects.filter(
        assigned_staff=request.auth,
        scheduled_date=today,
        is_active=True
    ).count()

    jobs_this_week = Job.objects.filter(
        assigned_staff=request.auth,
        scheduled_date__gte=week_start,
        is_active=True
    ).count()

    jobs_pending = Job.objects.filter(
        assigned_staff=request.auth,
        status=JobStatus.ASSIGNED,
        is_active=True
    ).count()

    jobs_in_progress = Job.objects.filter(
        assigned_staff=request.auth,
        status=JobStatus.IN_PROGRESS,
        is_active=True
    ).count()

    jobs_completed_month = Job.objects.filter(
        assigned_staff=request.auth,
        status=JobStatus.COMPLETED,
        completed_at__date__gte=month_start,
        is_active=True
    ).count()

    # Earnings this month
    earnings_agg = Job.objects.filter(
        assigned_staff=request.auth,
        status=JobStatus.COMPLETED,
        completed_at__date__gte=month_start
    ).aggregate(
        total=Coalesce(Sum(F('base_payment') + F('bonus_payment')), Value(Decimal('0')))
    )
    earnings = earnings_agg['total']

    return {
        "jobs_today": jobs_today,
        "jobs_this_week": jobs_this_week,
        "jobs_pending": jobs_pending,
        "jobs_in_progress": jobs_in_progress,
        "jobs_completed_month": jobs_completed_month,
        "earnings_month": earnings,
    }


# === Jobs ===
@router.get("/jobs", response=list[JobListSchema])
@paginate
def list_jobs(
    request,
    status: str = None,
    date_from: date = None,
    date_to: date = None,
):
    """List assigned jobs with optional filters."""
    qs = Job.objects.filter(assigned_staff=request.auth, is_active=True)
    if status:
        qs = qs.filter(status=status)
    if date_from:
        qs = qs.filter(scheduled_date__gte=date_from)
    if date_to:
        qs = qs.filter(scheduled_date__lte=date_to)
    return qs.select_related("order")


@router.get("/jobs/{job_id}", response={200: JobDetailSchema, 404: ErrorSchema})
def get_job(request, job_id: str):
    """Get job details."""
    job = get_object_or_404(
        Job.objects.select_related("order").prefetch_related(
            "order__items", "equipment_list__equipment"
        ),
        id=job_id,
        assigned_staff=request.auth,
    )
    return job


@router.post("/jobs/{job_id}/accept", response={200: MessageSchema, 400: ErrorSchema})
def accept_job(request, job_id: str):
    """Accept an assigned job."""
    job = get_object_or_404(Job, id=job_id, assigned_staff=request.auth)
    if job.status != JobStatus.ASSIGNED:
        return 400, {"error": "Job cannot be accepted in current status"}
    job.status = JobStatus.ACCEPTED
    job.save()
    return {"message": "Job accepted"}


@router.post("/jobs/{job_id}/start", response={200: MessageSchema, 400: ErrorSchema})
def start_job(request, job_id: str):
    """Start working on an accepted job."""
    job = get_object_or_404(Job, id=job_id, assigned_staff=request.auth)
    if job.status != JobStatus.ACCEPTED:
        return 400, {"error": "Job must be accepted before starting"}
    job.status = JobStatus.IN_PROGRESS
    job.started_at = timezone.now()
    job.save()
    return {"message": "Job started"}


@router.post("/jobs/{job_id}/complete", response={200: MessageSchema, 400: ErrorSchema})
def complete_job(request, job_id: str, payload: JobCompleteSchema):
    """Complete a job in progress."""
    job = get_object_or_404(Job, id=job_id, assigned_staff=request.auth)
    if job.status != JobStatus.IN_PROGRESS:
        return 400, {"error": "Job must be in progress to complete"}
    job.status = JobStatus.COMPLETED
    job.completed_at = timezone.now()
    job.completion_notes = payload.completion_notes
    job.customer_signature = payload.customer_signature or ""
    job.save()
    # Update order status
    job.order.status = OrderStatus.COMPLETED
    job.order.save()
    return {"message": "Job completed"}


@router.post("/jobs/{job_id}/transfer", response={200: MessageSchema, 400: ErrorSchema})
def request_transfer(request, job_id: str, payload: JobTransferSchema):
    """Request to transfer job to another staff member."""
    job = get_object_or_404(Job, id=job_id, assigned_staff=request.auth)
    if job.status not in [JobStatus.ASSIGNED, JobStatus.ACCEPTED]:
        return 400, {"error": "Cannot transfer job in current status"}
    # Create swap request
    JobSwapRequest.objects.create(
        requesting_staff=request.auth,
        target_staff_id=payload.target_staff_id,
        job=job,
        reason=payload.reason,
    )
    return {"message": "Transfer request created"}


# === Leave Requests ===
@router.get("/leave-requests", response=list[LeaveRequestSchema])
def list_leave_requests(request):
    """List staff's leave requests."""
    return LeaveRequest.objects.filter(staff=request.auth)


@router.post(
    "/leave-requests",
    response={201: LeaveRequestSchema, 400: ErrorSchema},
)
def create_leave_request(request, payload: LeaveRequestCreateSchema):
    """Create a new leave request."""
    if payload.end_date < payload.start_date:
        return 400, {"error": "End date must be after start date"}
    leave = LeaveRequest.objects.create(staff=request.auth, **payload.dict())
    return 201, leave


@router.delete(
    "/leave-requests/{leave_id}",
    response={200: MessageSchema, 400: ErrorSchema},
)
def cancel_leave_request(request, leave_id: str):
    """Cancel a pending leave request."""
    leave = get_object_or_404(LeaveRequest, id=leave_id, staff=request.auth)
    if leave.status != LeaveRequestStatus.PENDING:
        return 400, {"error": "Can only cancel pending requests"}
    leave.status = LeaveRequestStatus.CANCELLED
    leave.save()
    return {"message": "Leave request cancelled"}


# === Swap Requests ===
@router.get("/swap-requests/received", response=list[SwapRequestSchema])
def list_received_swaps(request):
    """List swap requests received by this staff."""
    return JobSwapRequest.objects.filter(
        target_staff=request.auth,
        status=SwapRequestStatus.PENDING,
    ).select_related("requesting_staff", "target_staff", "job")


@router.get("/swap-requests/sent", response=list[SwapRequestSchema])
def list_sent_swaps(request):
    """List swap requests sent by this staff."""
    return JobSwapRequest.objects.filter(
        requesting_staff=request.auth,
    ).select_related("requesting_staff", "target_staff", "job")


@router.post(
    "/swap-requests/{swap_id}/accept",
    response={200: MessageSchema, 400: ErrorSchema},
)
def accept_swap(request, swap_id: str):
    """Accept a swap request (transfers job to you)."""
    swap = get_object_or_404(
        JobSwapRequest, id=swap_id, target_staff=request.auth
    )
    if swap.status != SwapRequestStatus.PENDING:
        return 400, {"error": "Swap request already processed"}
    # Transfer the job
    swap.job.assigned_staff = request.auth
    swap.job.status = JobStatus.ASSIGNED
    swap.job.save()
    swap.status = SwapRequestStatus.ACCEPTED
    swap.save()
    return {"message": "Swap accepted, job transferred to you"}


@router.post(
    "/swap-requests/{swap_id}/reject",
    response={200: MessageSchema},
)
def reject_swap(request, swap_id: str):
    """Reject a swap request."""
    swap = get_object_or_404(
        JobSwapRequest, id=swap_id, target_staff=request.auth
    )
    swap.status = SwapRequestStatus.REJECTED
    swap.save()
    return {"message": "Swap rejected"}


# === Salary ===
@router.get("/salary/{year}/{month}", response=SalaryReportSchema)
def get_salary_report(request, year: int, month: int):
    """Get monthly salary report for completed jobs."""
    jobs = Job.objects.filter(
        assigned_staff=request.auth,
        status=JobStatus.COMPLETED,
        completed_at__year=year,
        completed_at__month=month,
    )
    agg = jobs.aggregate(
        total_base=Coalesce(Sum("base_payment"), Value(Decimal('0'))),
        total_bonus=Coalesce(Sum("bonus_payment"), Value(Decimal('0'))),
    )
    return {
        "month": month,
        "year": year,
        "completed_jobs": jobs.count(),
        "total_base_payment": agg["total_base"],
        "total_bonus_payment": agg["total_bonus"],
        "total_earnings": agg["total_base"] + agg["total_bonus"],
    }
