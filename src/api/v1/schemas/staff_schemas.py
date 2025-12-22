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
    customer_address: str
    customer_phone: str
    estimated_duration_mins: int

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_order_number(obj):
        return obj.order.order_number

    @staticmethod
    def resolve_customer_address(obj):
        return obj.order.address

    @staticmethod
    def resolve_customer_phone(obj):
        return obj.order.contact_phone


class JobDetailSchema(Schema):
    """Schema for job detail."""
    id: str
    order_number: str
    status: str
    scheduled_date: date
    scheduled_time: time
    customer_address: str
    customer_phone: str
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
    def resolve_order_number(obj):
        return obj.order.order_number

    @staticmethod
    def resolve_customer_address(obj):
        return obj.order.address

    @staticmethod
    def resolve_customer_phone(obj):
        return obj.order.contact_phone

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
    completion_notes: str
    customer_signature: Optional[str] = None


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
    requesting_staff_name: str
    target_staff_name: str
    job_id: str
    job_date: date
    reason: str
    status: str

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_requesting_staff_name(obj):
        return obj.requesting_staff.get_full_name() or obj.requesting_staff.username

    @staticmethod
    def resolve_target_staff_name(obj):
        return obj.target_staff.get_full_name() or obj.target_staff.username

    @staticmethod
    def resolve_job_id(obj):
        return str(obj.job.id)

    @staticmethod
    def resolve_job_date(obj):
        return obj.job.scheduled_date


class StaffProfileSchema(Schema):
    """Schema for staff profile response."""
    id: str
    employee_code: str
    name: str
    skills: list[str]
    is_available: bool
    max_daily_jobs: int


class SalaryReportSchema(Schema):
    """Schema for monthly salary report."""
    month: int
    year: int
    completed_jobs: int
    total_base_payment: Decimal
    total_bonus_payment: Decimal
    total_earnings: Decimal


class StaffStatsSchema(Schema):
    """Staff dashboard statistics schema."""
    jobs_today: int
    jobs_this_week: int
    jobs_pending: int
    jobs_in_progress: int
    jobs_completed_month: int
    earnings_month: Decimal
