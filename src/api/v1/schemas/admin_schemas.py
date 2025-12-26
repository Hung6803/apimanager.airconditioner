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
    """Schema for creating a job from order with mandatory staff assignment."""
    order_id: str
    scheduled_date: date
    scheduled_time: time
    assigned_staff_id: str  # Mandatory staff assignment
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
    """Schema for job in admin view (used by web portal)."""

    id: str
    order_id: str
    order_number: str
    status: str
    service_name: str
    customer_name: str
    customer_phone: str
    customer_address: str
    address: str
    scheduled_date: date
    scheduled_time: time
    scheduled_time_slot: str
    assigned_staff: Optional[str] = None
    staff_phone: Optional[str] = None
    notes: str
    total: Decimal
    base_payment: Decimal
    completed_at: Optional[datetime] = None
    completion_notes: str
    signature: Optional[str] = None
    created_at: datetime

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_order_id(obj):
        return str(obj.order_id)

    @staticmethod
    def resolve_order_number(obj):
        return obj.order.order_number

    @staticmethod
    def resolve_service_name(obj):
        items = list(obj.order.items.all())
        service_item = next((item for item in items if item.service), None)
        if service_item and service_item.service:
            return service_item.service.name
        if items and items[0].product:
            return items[0].product.name
        return "Dịch vụ"

    @staticmethod
    def resolve_customer_name(obj):
        return obj.order.customer.get_full_name() or obj.order.customer.username

    @staticmethod
    def resolve_customer_phone(obj):
        return obj.order.contact_phone or obj.order.customer.phone or ""

    @staticmethod
    def resolve_customer_address(obj):
        return obj.order.address

    @staticmethod
    def resolve_address(obj):
        return obj.order.address

    @staticmethod
    def resolve_scheduled_time_slot(obj):
        if obj.order.preferred_time_slot:
            return obj.order.preferred_time_slot
        return obj.scheduled_time.strftime("%H:%M")

    @staticmethod
    def resolve_assigned_staff(obj):
        if obj.assigned_staff:
            return obj.assigned_staff.get_full_name() or obj.assigned_staff.username
        return None

    @staticmethod
    def resolve_staff_phone(obj):
        return obj.assigned_staff.phone if obj.assigned_staff else None

    @staticmethod
    def resolve_notes(obj):
        return obj.order.notes or ""

    @staticmethod
    def resolve_total(obj):
        return obj.order.total

    @staticmethod
    def resolve_completion_notes(obj):
        return obj.completion_notes or ""

    @staticmethod
    def resolve_signature(obj):
        return obj.customer_signature or None


class AdminOrderSchema(Schema):
    """Schema for listing customer orders in admin view."""

    id: str
    order_number: str
    status: str
    payment_status: str
    customer_name: str
    customer_phone: str
    district: str
    address: str
    preferred_date: Optional[date] = None
    preferred_time_slot: Optional[str] = None
    service_types: list[str]
    skill_names: list[str]  # Skill names from Service.skills M2M for staff matching
    total: Decimal
    created_at: datetime
    has_job: bool

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_customer_name(obj):
        return obj.customer.get_full_name() or obj.customer.username

    @staticmethod
    def resolve_customer_phone(obj):
        return obj.customer.phone or ""

    @staticmethod
    def resolve_service_types(obj):
        return [
            item.service.service_type
            for item in obj.items.all()
            if item.service
        ]

    @staticmethod
    def resolve_skill_names(obj):
        """Extract skill names from Service.skills M2M for staff matching."""
        skills = set()
        for item in obj.items.all():
            if item.service:
                for skill in item.service.skills.filter(is_active=True):
                    skills.add(skill.name)
        return list(skills)

    @staticmethod
    def resolve_has_job(obj):
        return bool(getattr(obj, "has_job", False))


# === Leave Management ===
class LeaveReviewSchema(Schema):
    """Schema for reviewing leave request."""
    status: str  # approved, rejected
    review_notes: str = ""


class LeaveCountsSchema(Schema):
    """Schema for leave request counts by status."""
    pending: int
    approved: int
    rejected: int
    total: int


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
class RevenueByServiceSchema(Schema):
    """Schema for revenue by service."""
    service_name: str
    revenue: Decimal


class DailyStatsSchema(Schema):
    """Schema for daily statistics."""
    date: str
    revenue: Decimal
    orders: int


class FinancialSummarySchema(Schema):
    """Schema for monthly financial summary."""
    total_revenue: Decimal
    completed_orders: int
    average_order_value: Decimal
    revenue_change: Optional[Decimal] = None
    orders_change: Optional[int] = None
    top_service: Optional[str] = None
    revenue_by_service: list[RevenueByServiceSchema]
    daily_stats: list[DailyStatsSchema]


class OrderFinanceSchema(Schema):
    """Schema for order in finance view."""
    id: str
    order_number: str
    customer_name: str
    service_name: str
    total: Decimal
    status: str
    completed_at: Optional[datetime] = None

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_order_number(obj):
        return obj.order_number

    @staticmethod
    def resolve_customer_name(obj):
        customer = obj.customer
        full_name = customer.get_full_name()
        return full_name if full_name else customer.username

    @staticmethod
    def resolve_service_name(obj):
        # Get first service from order items
        for item in obj.items.all():
            if item.service:
                return item.service.name
        for item in obj.items.all():
            if item.product:
                return item.product.name
        return "Dịch vụ"

    @staticmethod
    def resolve_completed_at(obj):
        # Get from job if exists
        job = obj.jobs.filter(status="completed").first()
        return job.completed_at if job else None


# === Services ===
class ServiceSkillSchema(Schema):
    """Schema for skill in service view (minimal info)."""
    id: str
    name: str

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)


class ServiceSchema(Schema):
    """Schema for service in admin view."""
    id: str
    name: str
    service_type: str
    description: str
    base_price: Decimal
    estimated_duration_mins: int
    skills: list[ServiceSkillSchema]  # Skills required for this service

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_skills(obj):
        return obj.skills.filter(is_active=True)


class ServiceCreateSchema(Schema):
    """Schema for creating a service with skills."""
    name: str
    service_type: str  # installation, maintenance, repair
    description: str = ""
    base_price: Decimal = Decimal("0")
    estimated_duration_mins: int = 60
    skill_ids: list[str] = []  # IDs of skills required for this service


class ServiceUpdateSchema(Schema):
    """Schema for updating a service."""
    name: Optional[str] = None
    service_type: Optional[str] = None
    description: Optional[str] = None
    base_price: Optional[Decimal] = None
    estimated_duration_mins: Optional[int] = None
    skill_ids: Optional[list[str]] = None  # Update skills if provided


# === Skills ===
class SkillSchema(Schema):
    """Schema for skill in admin view."""
    id: str
    name: str
    description: str

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)


class SkillCreateSchema(Schema):
    """Schema for creating a skill."""
    name: str
    description: str = ""


class SkillUpdateSchema(Schema):
    """Schema for updating a skill."""
    name: Optional[str] = None
    description: Optional[str] = None


# === Dashboard ===
class AdminDashboardStatsSchema(Schema):
    """Schema for admin dashboard statistics."""
    jobs_pending: int
    jobs_today: int
    orders_pending: int
    orders_this_week: int
    staff_available: int
    staff_total: int
    leave_requests_pending: int


# === Staff Management (Detail) ===
class StaffDetailSchema(Schema):
    """Detailed staff information schema."""
    id: str
    username: str
    first_name: str
    last_name: str
    phone: str
    email: str
    employee_code: str
    skills: list[str]
    is_available: bool
    max_daily_jobs: int
    jobs_total: int
    jobs_completed: int
    jobs_today: int
    created_at: datetime


class StaffUpdateSchema(Schema):
    """Schema for updating staff member."""
    username: Optional[str] = None
    password: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    employee_code: Optional[str] = None
    skills: Optional[list[str]] = None
    max_daily_jobs: Optional[int] = None
    is_available: Optional[bool] = None
