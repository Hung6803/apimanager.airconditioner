"""
Payment API router for AC Management System.
"""
import json
from ninja import Router
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.http import HttpRequest

from apps.orders.models import Order
from apps.payments.models import Payment, PaymentStatus, PaymentMethod, SepayWebhookLog
from ..schemas.payment_schemas import (
    CreatePaymentSchema,
    PaymentResponseSchema,
    PaymentStatusSchema,
)
from ..schemas.auth_schemas import ErrorSchema
from ..permissions import CustomerAuth
from services.sepay_service import get_sepay_service

router = Router(tags=["payments"])


@router.post("/create", response={201: PaymentResponseSchema, 400: ErrorSchema}, auth=CustomerAuth())
def create_payment(request, payload: CreatePaymentSchema):
    """Create payment and generate QR code."""
    order = get_object_or_404(Order, id=payload.order_id, customer=request.auth)

    if order.payment_status == "paid":
        return 400, {"error": "Order already paid"}

    # Check for existing pending payment
    existing = Payment.objects.filter(order=order, status=PaymentStatus.PENDING).first()
    if existing:
        return 201, existing

    service = get_sepay_service()
    qr_result = service.generate_qr_code(
        order_id=str(order.id),
        amount=int(order.total),
        description=f"Payment for order {order.order_number}",
    )

    if not qr_result.success:
        return 400, {"error": qr_result.error or "Failed to generate QR code"}

    payment = Payment.objects.create(
        order=order,
        amount=order.total,
        method=PaymentMethod.VIETQR,
        status=PaymentStatus.PENDING,
        transaction_id=qr_result.transaction_id,
        qr_code_url=qr_result.qr_code_url or "",
        qr_content=qr_result.qr_content or "",
    )
    return 201, payment


@router.get("/{payment_id}/status", response=PaymentStatusSchema, auth=CustomerAuth())
def get_payment_status(request, payment_id: str):
    """Check payment status."""
    payment = get_object_or_404(Payment, id=payment_id, order__customer=request.auth)
    return payment


@router.post("/webhook/sepay", auth=None)
def sepay_webhook(request: HttpRequest):
    """
    Handle Sepay payment webhook.
    Verify signature, update payment status.
    """
    service = get_sepay_service()

    # Get signature from header
    signature = request.headers.get("X-Sepay-Signature", "")
    payload_bytes = request.body

    # Log webhook
    try:
        payload = json.loads(payload_bytes)
    except json.JSONDecodeError:
        SepayWebhookLog.objects.create(
            payload={},
            signature=signature,
            is_valid=False,
            error_message="Invalid JSON",
        )
        return {"status": "error", "message": "Invalid payload"}

    # Verify signature
    is_valid = service.verify_webhook_signature(payload_bytes, signature)
    log = SepayWebhookLog.objects.create(
        payload=payload,
        signature=signature,
        is_valid=is_valid,
    )

    if not is_valid:
        log.error_message = "Invalid signature"
        log.save()
        return {"status": "error", "message": "Invalid signature"}

    # Parse and process
    validation = service.parse_webhook_payload(payload)
    if not validation.is_valid:
        log.error_message = validation.error or "Invalid payload"
        log.save()
        return {"status": "error", "message": validation.error}

    # Find payment by transaction_id
    payment = Payment.objects.filter(transaction_id=validation.transaction_id).first()
    if not payment:
        log.error_message = "Payment not found"
        log.save()
        return {"status": "error", "message": "Payment not found"}

    # Idempotency check
    if payment.status == PaymentStatus.SUCCESS:
        log.processed = True
        log.save()
        return {"status": "ok", "message": "Already processed"}

    # Update payment
    if validation.status == "success":
        payment.status = PaymentStatus.SUCCESS
        payment.order.payment_status = "paid"
        payment.order.save()
    else:
        payment.status = PaymentStatus.FAILED

    payment.webhook_received_at = timezone.now()
    payment.webhook_payload = payload
    payment.save()

    log.processed = True
    log.save()

    return {"status": "ok"}
