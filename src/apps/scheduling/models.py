"""
Scheduling models for AC Management System.
Equipment, jobs, leave requests, and swap requests.
"""
from django.db import models
from apps.core.models import SoftDeleteModel, TimeStampedModel


class JobStatus(models.TextChoices):
    """Job status choices."""
    PENDING = "pending", "Pending"  # Job created but no staff assigned yet
    ASSIGNED = "assigned", "Assigned"
    ACCEPTED = "accepted", "Accepted"
    IN_PROGRESS = "in_progress", "In Progress"
    COMPLETED = "completed", "Completed"
    CANCELLED = "cancelled", "Cancelled"
    TRANSFERRED = "transferred", "Transferred"


class LeaveRequestStatus(models.TextChoices):
    """Leave request status choices."""
    PENDING = "pending", "Pending"
    APPROVED = "approved", "Approved"
    REJECTED = "rejected", "Rejected"
    CANCELLED = "cancelled", "Cancelled"


class SwapRequestStatus(models.TextChoices):
    """Swap request status choices."""
    PENDING = "pending", "Pending"
    ACCEPTED = "accepted", "Accepted"
    REJECTED = "rejected", "Rejected"
    CANCELLED = "cancelled", "Cancelled"


class Equipment(SoftDeleteModel):
    """Tools and equipment required for services."""

    name = models.CharField(max_length=200)
    code = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True)
    quantity_available = models.PositiveIntegerField(default=1)

    class Meta:
        db_table = "equipment"
        verbose_name = "Equipment"
        verbose_name_plural = "Equipment"
        ordering = ["name"]

    def __str__(self):
        return f"{self.code} - {self.name}"


class ServiceEquipment(TimeStampedModel):
    """Links services to required equipment with quantity."""

    service = models.ForeignKey(
        "products.Service",
        on_delete=models.CASCADE,
        related_name="equipment_requirements",
    )
    equipment = models.ForeignKey(
        Equipment,
        on_delete=models.CASCADE,
        related_name="service_requirements",
    )
    quantity_required = models.PositiveIntegerField(default=1)

    class Meta:
        db_table = "service_equipment"
        verbose_name = "Service Equipment"
        verbose_name_plural = "Service Equipment"
        unique_together = ["service", "equipment"]

    def __str__(self):
        return f"{self.service.name} requires {self.quantity_required}x {self.equipment.name}"


class Job(SoftDeleteModel):
    """A scheduled job for an order, assigned to staff."""

    order = models.ForeignKey(
        "orders.Order",
        on_delete=models.CASCADE,
        related_name="jobs",
    )
    assigned_staff = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_jobs",
    )
    status = models.CharField(
        max_length=20,
        choices=JobStatus.choices,
        default=JobStatus.PENDING,  # Jobs start as pending until staff assigned
    )
    scheduled_date = models.DateField()
    scheduled_time = models.TimeField()
    estimated_duration_mins = models.PositiveIntegerField(default=60)

    # Completion tracking
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    completion_notes = models.TextField(blank=True)
    customer_signature = models.TextField(blank=True)

    # Salary calculation (VND)
    base_payment = models.DecimalField(max_digits=10, decimal_places=0, default=0)
    bonus_payment = models.DecimalField(max_digits=10, decimal_places=0, default=0)

    class Meta:
        db_table = "jobs"
        ordering = ["scheduled_date", "scheduled_time"]

    def __str__(self):
        return f"Job {self.id} - {self.order.order_number}"


class JobEquipment(TimeStampedModel):
    """Equipment required for a specific job."""

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="equipment_list",
    )
    equipment = models.ForeignKey(
        Equipment,
        on_delete=models.CASCADE,
        related_name="job_assignments",
    )
    quantity_required = models.PositiveIntegerField(default=1)
    is_checked_out = models.BooleanField(default=False)

    class Meta:
        db_table = "job_equipment"

    def __str__(self):
        return f"{self.job} - {self.equipment.name}"


class LeaveRequest(TimeStampedModel):
    """Staff leave request with approval workflow."""

    staff = models.ForeignKey(
        "users.User",
        on_delete=models.CASCADE,
        related_name="leave_requests",
    )
    start_date = models.DateField()
    end_date = models.DateField()
    reason = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=LeaveRequestStatus.choices,
        default=LeaveRequestStatus.PENDING,
    )
    reviewed_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_leaves",
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    review_notes = models.TextField(blank=True)

    class Meta:
        db_table = "leave_requests"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Leave: {self.staff.username} ({self.start_date} - {self.end_date})"


class JobSwapRequest(TimeStampedModel):
    """Request to swap/transfer a job to another staff member."""

    requesting_staff = models.ForeignKey(
        "users.User",
        on_delete=models.CASCADE,
        related_name="swap_requests_sent",
    )
    target_staff = models.ForeignKey(
        "users.User",
        on_delete=models.CASCADE,
        related_name="swap_requests_received",
    )
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="swap_requests",
    )
    reason = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=SwapRequestStatus.choices,
        default=SwapRequestStatus.PENDING,
    )

    class Meta:
        db_table = "job_swap_requests"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Swap: {self.requesting_staff.username} -> {self.target_staff.username}"
