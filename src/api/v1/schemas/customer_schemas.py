"""
Customer API schemas for AC Management System.
"""
from ninja import Schema
from typing import Optional
from datetime import date, datetime
from decimal import Decimal


class AddressSchema(Schema):
    """Address information schema."""
    address: str
    district: str
    city: str
    contact_phone: str


class OrderItemCreateSchema(Schema):
    """Schema for creating an order item."""
    product_id: Optional[str] = None
    service_id: Optional[str] = None
    quantity: int = 1
    notes: str = ""


class ServiceRequestSchema(Schema):
    """Schema for creating a service request / order."""
    items: list[OrderItemCreateSchema]
    address: AddressSchema
    preferred_date: Optional[date] = None
    preferred_time_slot: Optional[str] = None
    notes: str = ""


class OrderItemResponseSchema(Schema):
    """Schema for order item response."""
    id: str
    product_name: Optional[str] = None
    service_name: Optional[str] = None
    quantity: int
    unit_price: Decimal
    total_price: Decimal

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_product_name(obj):
        return obj.product.name if obj.product else None

    @staticmethod
    def resolve_service_name(obj):
        return obj.service.name if obj.service else None


class OrderResponseSchema(Schema):
    """Schema for order response."""
    id: str
    order_number: str
    status: str
    payment_status: str
    address: str
    district: str
    city: str
    contact_phone: str
    preferred_date: Optional[date] = None
    preferred_time_slot: Optional[str] = None
    scheduled_date: Optional[date] = None
    subtotal: Decimal
    total: Decimal
    items: list[OrderItemResponseSchema]
    created_at: datetime

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)


class OrderListSchema(Schema):
    """Schema for order list (without items for performance)."""
    id: str
    order_number: str
    status: str
    payment_status: str
    total: Decimal
    created_at: datetime

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)


class ProductListSchema(Schema):
    """Schema for product catalog list."""
    id: str
    name: str
    category: str
    brand: str
    price: Decimal
    warranty_months: int

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)


class ServiceListSchema(Schema):
    """Schema for service catalog list."""
    id: str
    name: str
    service_type: str
    base_price: Decimal
    estimated_duration_mins: int

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)


class WarrantyResponseSchema(Schema):
    """Schema for warranty response."""
    id: str
    product_name: Optional[str] = None
    service_name: Optional[str] = None
    serial_number: str
    purchase_date: date
    expiry_date: date
    is_active: bool

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_product_name(obj):
        return obj.product.name if obj.product else None

    @staticmethod
    def resolve_service_name(obj):
        return obj.service.name if obj.service else None

    @staticmethod
    def resolve_is_active(obj):
        return obj.is_valid


class CustomerProfileSchema(Schema):
    """Schema for customer profile response."""
    phone: Optional[str] = None
    default_address: str
    district: str
    city: str

    @staticmethod
    def resolve_phone(obj):
        return obj.user.phone


class CustomerProfileUpdateSchema(Schema):
    """Schema for updating customer profile."""
    default_address: Optional[str] = None
    district: Optional[str] = None
    city: Optional[str] = None
