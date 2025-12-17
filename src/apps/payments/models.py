"""
Payment models for AC Management System.
"""
from django.db import models
from apps.core.models import TimeStampedModel


class PaymentMethod(models.TextChoices):
    VIETQR = "vietqr", "VietQR"
    CASH = "cash", "Cash"
    BANK_TRANSFER = "bank_transfer", "Bank Transfer"


class PaymentStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    PROCESSING = "processing", "Processing"
    SUCCESS = "success", "Success"
    FAILED = "failed", "Failed"
    REFUNDED = "refunded", "Refunded"


class Payment(TimeStampedModel):
    """Payment record linked to order."""

    order = models.ForeignKey(
        "orders.Order", on_delete=models.CASCADE, related_name="payments"
    )
    amount = models.DecimalField(max_digits=12, decimal_places=0)
    method = models.CharField(
        max_length=20, choices=PaymentMethod.choices, default=PaymentMethod.VIETQR
    )
    status = models.CharField(
        max_length=20, choices=PaymentStatus.choices, default=PaymentStatus.PENDING
    )

    # Sepay specific
    transaction_id = models.CharField(max_length=100, unique=True, null=True, blank=True)
    qr_code_url = models.URLField(blank=True)
    qr_content = models.TextField(blank=True)

    # Webhook data
    webhook_received_at = models.DateTimeField(null=True, blank=True)
    webhook_payload = models.JSONField(null=True, blank=True)

    class Meta:
        db_table = "payments"

    def __str__(self):
        return f"Payment {self.id} - {self.status}"


class SepayWebhookLog(TimeStampedModel):
    """Log all webhook calls for debugging/auditing."""

    payload = models.JSONField()
    signature = models.CharField(max_length=255)
    is_valid = models.BooleanField()
    processed = models.BooleanField(default=False)
    error_message = models.TextField(blank=True)

    class Meta:
        db_table = "sepay_webhook_logs"

    def __str__(self):
        return f"Webhook {self.id} - valid={self.is_valid}"
