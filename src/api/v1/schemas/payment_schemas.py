"""
Payment API schemas for AC Management System.
"""
from ninja import Schema
from typing import Optional
from datetime import datetime
from decimal import Decimal


class CreatePaymentSchema(Schema):
    """Schema for creating a payment."""

    order_id: str
    method: str = "vietqr"


class PaymentResponseSchema(Schema):
    """Schema for payment response."""

    id: str
    order_id: str
    amount: Decimal
    method: str
    status: str
    transaction_id: Optional[str] = None
    qr_code_url: Optional[str] = None
    created_at: datetime

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)

    @staticmethod
    def resolve_order_id(obj):
        return str(obj.order_id)


class PaymentStatusSchema(Schema):
    """Schema for payment status check."""

    id: str
    status: str
    transaction_id: Optional[str] = None
    webhook_received_at: Optional[datetime] = None

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)


class WebhookPayloadSchema(Schema):
    """Schema for Sepay webhook payload."""

    transaction_id: str
    amount: int
    status: str
    reference: str
    timestamp: str
