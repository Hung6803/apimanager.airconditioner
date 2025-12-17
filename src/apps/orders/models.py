"""
Order models for AC Management System.
"""
from django.db import models
from apps.core.models import SoftDeleteModel, TimeStampedModel


class OrderStatus(models.TextChoices):
    """Order status choices."""
    PENDING = "pending", "Pending"
    CONFIRMED = "confirmed", "Confirmed"
    SCHEDULED = "scheduled", "Scheduled"
    IN_PROGRESS = "in_progress", "In Progress"
    COMPLETED = "completed", "Completed"
    CANCELLED = "cancelled", "Cancelled"


class PaymentStatus(models.TextChoices):
    """Payment status choices."""
    PENDING = "pending", "Pending"
    PAID = "paid", "Paid"
    FAILED = "failed", "Failed"
    REFUNDED = "refunded", "Refunded"


class Order(SoftDeleteModel):
    """Customer order for products/services."""

    customer = models.ForeignKey(
        "users.User",
        on_delete=models.CASCADE,
        related_name="orders",
    )
    order_number = models.CharField(max_length=20, unique=True)
    status = models.CharField(
        max_length=20,
        choices=OrderStatus.choices,
        default=OrderStatus.PENDING,
    )
    payment_status = models.CharField(
        max_length=20,
        choices=PaymentStatus.choices,
        default=PaymentStatus.PENDING,
    )

    # Address
    address = models.TextField()
    district = models.CharField(max_length=100)
    city = models.CharField(max_length=100)
    contact_phone = models.CharField(max_length=15)

    # Scheduling
    preferred_date = models.DateField(null=True, blank=True)
    preferred_time_slot = models.CharField(max_length=20, blank=True)
    scheduled_date = models.DateField(null=True, blank=True)
    scheduled_time = models.TimeField(null=True, blank=True)

    # Totals (VND - no decimals)
    subtotal = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    discount = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    total = models.DecimalField(max_digits=12, decimal_places=0, default=0)

    notes = models.TextField(blank=True)

    class Meta:
        db_table = "orders"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.order_number} - {self.customer.username}"


class OrderItem(TimeStampedModel):
    """Individual item in an order."""

    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="items",
    )
    product = models.ForeignKey(
        "products.Product",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    service = models.ForeignKey(
        "products.Service",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=12, decimal_places=0)
    total_price = models.DecimalField(max_digits=12, decimal_places=0)
    notes = models.TextField(blank=True)

    class Meta:
        db_table = "order_items"

    def __str__(self):
        item_name = self.product.name if self.product else self.service.name if self.service else "Unknown"
        return f"{self.order.order_number} - {item_name} x{self.quantity}"
