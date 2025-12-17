"""
Admin API schemas for AC Management System.
"""
from ninja import Schema
from typing import Optional
from datetime import date, time, datetime
from decimal import Decimal


# === Scheduling ===
class StaffSuggestionSchema(Schema):
    """Schema for staff suggestion response."""
    staff_id: str
    staff_name: str
    score: float
    reasons: list[str]
    warnings: list[str]


class JobAssignSchema(Schema):
    """Schema for assigning staff to job."""
    staff_id: str


class JobCreateSchema(Schema):
    """Schema for creating a job from order."""
    order_id: str
    scheduled_date: date
    scheduled_time: time
    estimated_duration_mins: int = 60
    base_payment: Decimal = Decimal("0")


class JobUpdateSchema(Schema):
    """Schema for updating job details."""
    scheduled_date: Optional[date] = None
    scheduled_time: Optional[time] = None
    assigned_staff_id: Optional[str] = None
    base_payment: Optional[Decimal] = None
    bonus_payment: Optional[Decimal] = None


class JobAdminSchema(Schema):
    """Schema for job in admin view."""
    id: str
    order_number: str
    status: str
    scheduled_date: date
    scheduled_time: time
    assigned_staff_name: Optional[str] = None
    customer_address: str
    base_payment: Decimal

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_order_number(obj):
        return obj.order.order_number

    @staticmethod
    def resolve_assigned_staff_name(obj):
        if obj.assigned_staff:
            return obj.assigned_staff.get_full_name() or obj.assigned_staff.username
        return None

    @staticmethod
    def resolve_customer_address(obj):
        return obj.order.address


# === Leave Management ===
class LeaveReviewSchema(Schema):
    """Schema for reviewing leave request."""
    status: str  # approved, rejected
    review_notes: str = ""


class LeaveAdminSchema(Schema):
    """Schema for leave request in admin view."""
    id: str
    staff_name: str
    start_date: date
    end_date: date
    reason: str
    status: str
    created_at: datetime

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_staff_name(obj):
        return obj.staff.get_full_name() or obj.staff.username


# === Staff Management ===
class StaffCreateSchema(Schema):
    """Schema for creating staff member."""
    username: str
    password: str
    first_name: str
    last_name: str
    phone: str
    employee_code: str
    skills: list[str] = []
    max_daily_jobs: int = 4


class StaffListSchema(Schema):
    """Schema for staff list in admin view."""
    id: str
    username: str
    full_name: str
    employee_code: str
    skills: list[str]
    is_available: bool
    jobs_today: int


# === Financial ===
class FinancialSummarySchema(Schema):
    """Schema for monthly financial summary."""
    period: str
    total_revenue: Decimal
    total_staff_payments: Decimal
    orders_completed: int
    orders_pending: int


class OrderFinanceSchema(Schema):
    """Schema for order in finance view."""
    id: str
    order_number: str
    total: Decimal
    payment_status: str
    created_at: datetime

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)
