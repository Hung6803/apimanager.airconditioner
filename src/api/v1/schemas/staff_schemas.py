"""
Staff API schemas for AC Management System.
"""
from ninja import Schema
from typing import Optional
from datetime import date, time, datetime
from decimal import Decimal


class JobListSchema(Schema):
    """Schema for job list."""
    id: str
    order_number: str
    status: str
    scheduled_date: date
    scheduled_time: time
    scheduled_time_slot: str
    customer_name: str
    customer_phone: str
    customer_address: str
    address: str  # Alias for customer_address
    service_name: str
    estimated_duration_mins: int

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_order_number(obj):
        return obj.order.order_number

    @staticmethod
    def resolve_scheduled_time_slot(obj):
        # Convert time to slot string (e.g., "08:00 - 10:00")
        if obj.scheduled_time:
            hour = obj.scheduled_time.hour
            if hour < 12:
                return "morning"
            elif hour < 17:
                return "afternoon"
            else:
                return "evening"
        return "morning"

    @staticmethod
    def resolve_customer_name(obj):
        customer = obj.order.customer
        full_name = customer.get_full_name()
        return full_name if full_name else customer.username

    @staticmethod
    def resolve_customer_address(obj):
        return obj.order.address

    @staticmethod
    def resolve_address(obj):
        return obj.order.address

    @staticmethod
    def resolve_customer_phone(obj):
        return obj.order.contact_phone

    @staticmethod
    def resolve_service_name(obj):
        # Get service name from order items
        for item in obj.order.items.all():
            if item.service:
                return item.service.name
        for item in obj.order.items.all():
            if item.product:
                return item.product.name
        return "Dịch vụ"


class JobDetailSchema(Schema):
    """Schema for job detail."""
    id: str
    order_id: str
    order_number: str
    status: str
    scheduled_date: date
    scheduled_time: time
    # Frontend-compatible fields
    customer_name: str
    customer_phone: str
    address: str
    scheduled_time_slot: str
    service_name: str
    items: list[dict]
    notes: Optional[str] = None
    created_at: datetime
    # Additional fields
    customer_address: str
    estimated_duration_mins: int
    order_items: list[dict]
    equipment: list[dict]
    completion_notes: str
    base_payment: Decimal
    bonus_payment: Decimal
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_order_id(obj):
        return str(obj.order.id)

    @staticmethod
    def resolve_order_number(obj):
        return obj.order.order_number

    @staticmethod
    def resolve_created_at(obj):
        return obj.created_at

    @staticmethod
    def resolve_customer_name(obj):
        """Get customer full name from order."""
        customer = obj.order.customer
        full_name = customer.get_full_name()
        return full_name if full_name else customer.username

    @staticmethod
    def resolve_customer_address(obj):
        return obj.order.address

    @staticmethod
    def resolve_address(obj):
        """Alias for customer_address for frontend compatibility."""
        return obj.order.address

    @staticmethod
    def resolve_customer_phone(obj):
        return obj.order.contact_phone

    @staticmethod
    def resolve_scheduled_time_slot(obj):
        """Format scheduled time as time slot string."""
        if obj.scheduled_time:
            return obj.scheduled_time.strftime("%H:%M")
        return ""

    @staticmethod
    def resolve_service_name(obj):
        """Get primary service name from order items."""
        for item in obj.order.items.all():
            if item.service:
                return item.service.name
        for item in obj.order.items.all():
            if item.product:
                return item.product.name
        return "Dịch vụ"

    @staticmethod
    def resolve_items(obj):
        """Return items formatted for frontend."""
        return [
            {
                "name": item.service.name if item.service else (item.product.name if item.product else "Unknown"),
                "quantity": item.quantity,
                "unit_price": float(item.unit_price),
            }
            for item in obj.order.items.all()
        ]

    @staticmethod
    def resolve_notes(obj):
        """Get notes from order."""
        return obj.order.notes or obj.completion_notes or None

    @staticmethod
    def resolve_order_items(obj):
        return [
            {
                "id": str(item.id),
                "product_name": item.product.name if item.product else None,
                "service_name": item.service.name if item.service else None,
                "quantity": item.quantity,
            }
            for item in obj.order.items.all()
        ]

    @staticmethod
    def resolve_equipment(obj):
        return [
            {
                "id": str(eq.id),
                "equipment_name": eq.equipment.name,
                "quantity_required": eq.quantity_required,
                "is_checked_out": eq.is_checked_out,
            }
            for eq in obj.equipment_list.all()
        ]


class JobTransferSchema(Schema):
    """Schema for job transfer request."""
    target_staff_id: str
    reason: str


class JobCompleteSchema(Schema):
    """Schema for completing a job."""
    # Frontend sends 'notes' and 'signature'
    notes: Optional[str] = None
    signature: str


class LeaveRequestCreateSchema(Schema):
    """Schema for creating a leave request."""
    start_date: date
    end_date: date
    reason: str


class LeaveRequestSchema(Schema):
    """Schema for leave request response."""
    id: str
    start_date: date
    end_date: date
    reason: str
    status: str
    reviewed_at: Optional[datetime] = None
    review_notes: str

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)


class SwapRequestCreateSchema(Schema):
    """Schema for creating a swap request."""
    target_staff_id: str
    job_id: str
    reason: str


class SwapRequestSchema(Schema):
    """Schema for swap request response."""
    id: str
    # Staff names (frontend expects from_staff_name, to_staff_name)
    from_staff_name: str
    to_staff_name: str
    # Job info
    job_id: str
    order_number: str
    job_date: date
    job_service: str
    # Request details
    reason: str
    status: str

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_from_staff_name(obj):
        return obj.requesting_staff.get_full_name() or obj.requesting_staff.username

    @staticmethod
    def resolve_to_staff_name(obj):
        return obj.target_staff.get_full_name() or obj.target_staff.username

    @staticmethod
    def resolve_job_id(obj):
        return str(obj.job.id)

    @staticmethod
    def resolve_order_number(obj):
        return obj.job.order.order_number

    @staticmethod
    def resolve_job_date(obj):
        return obj.job.scheduled_date

    @staticmethod
    def resolve_job_service(obj):
        """Get service name from job's order items."""
        for item in obj.job.order.items.all():
            if item.service:
                return item.service.name
        for item in obj.job.order.items.all():
            if item.product:
                return item.product.name
        return "Dịch vụ"


class StaffProfileSchema(Schema):
    """Schema for staff profile response."""
    id: str
    employee_code: str
    name: str
    skills: list[str]
    is_available: bool
    max_daily_jobs: int


class SalaryJobSchema(Schema):
    """Schema for individual job in salary report."""
    id: str
    service_name: str
    completed_date: date
    commission: Decimal

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_service_name(obj):
        # Get service name from order items
        for item in obj.order.items.all():
            if item.service:
                return item.service.name
        for item in obj.order.items.all():
            if item.product:
                return item.product.name
        return "Dịch vụ"

    @staticmethod
    def resolve_completed_date(obj):
        return obj.completed_at.date() if obj.completed_at else obj.scheduled_date

    @staticmethod
    def resolve_commission(obj):
        return obj.base_payment + obj.bonus_payment


class SalaryReportSchema(Schema):
    """Schema for monthly salary report."""
    year: int
    month: int
    # Frontend-compatible fields
    base: Decimal
    commission: Decimal
    bonus: Decimal
    deductions: Decimal
    total: Decimal
    jobs_completed: int
    jobs: list[SalaryJobSchema]


class OtherStaffSchema(Schema):
    """Schema for listing other staff members (for transfer requests)."""
    id: str
    name: str
    employee_code: str

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_name(obj):
        return obj.get_full_name() or obj.username

    @staticmethod
    def resolve_employee_code(obj):
        return getattr(obj, 'staff_profile', None) and obj.staff_profile.employee_code or ""


class StaffStatsSchema(Schema):
    """Staff dashboard statistics schema."""
    jobs_today: int
    jobs_this_week: int
    jobs_pending: int
    jobs_in_progress: int
    jobs_completed_month: int
    earnings_month: Decimal
