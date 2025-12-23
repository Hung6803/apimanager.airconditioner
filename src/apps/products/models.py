"""
Product, Service, and Warranty models for AC Management System.
"""
from django.db import models
from apps.core.models import SoftDeleteModel


class ProductCategory(models.TextChoices):
    """Product category choices."""
    AC_UNIT = "ac_unit", "Air Conditioner Unit"
    PART = "part", "Spare Part"
    ACCESSORY = "accessory", "Accessory"


class Product(SoftDeleteModel):
    """Product catalog for AC units, parts, and accessories."""

    name = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=ProductCategory.choices)
    brand = models.CharField(max_length=100)
    model_number = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=12, decimal_places=0)  # VND
    warranty_months = models.PositiveIntegerField(default=12)
    stock_quantity = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = "products"
        verbose_name = "Product"
        verbose_name_plural = "Products"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.brand} {self.name} ({self.model_number})"


class ServiceType(models.TextChoices):
    """Service type choices."""
    INSTALLATION = "installation", "Installation"
    MAINTENANCE = "maintenance", "Maintenance"
    REPAIR = "repair", "Repair"


class Skill(SoftDeleteModel):
    """Staff skills for service assignments."""

    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)

    class Meta:
        db_table = "skills"
        verbose_name = "Skill"
        verbose_name_plural = "Skills"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Service(SoftDeleteModel):
    """Service offerings (installation, maintenance, repair)."""

    name = models.CharField(max_length=200)
    service_type = models.CharField(max_length=20, choices=ServiceType.choices)
    description = models.TextField(blank=True)
    base_price = models.DecimalField(max_digits=12, decimal_places=0)  # VND
    estimated_duration_mins = models.PositiveIntegerField(default=60)
    # Many-to-many relationship with skills required for this service
    skills = models.ManyToManyField(
        Skill,
        related_name="services",
        blank=True,
        help_text="Skills required to perform this service",
    )

    class Meta:
        db_table = "services"
        verbose_name = "Service"
        verbose_name_plural = "Services"
        ordering = ["service_type", "name"]

    def __str__(self):
        return f"{self.name} ({self.get_service_type_display()})"


class Warranty(SoftDeleteModel):
    """Warranty tracking for products and services."""

    customer = models.ForeignKey(
        "users.User",
        on_delete=models.CASCADE,
        related_name="warranties",
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="warranties",
    )
    service = models.ForeignKey(
        Service,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="warranties",
    )
    serial_number = models.CharField(max_length=100, blank=True)
    purchase_date = models.DateField()
    expiry_date = models.DateField()
    notes = models.TextField(blank=True)

    class Meta:
        db_table = "warranties"
        verbose_name = "Warranty"
        verbose_name_plural = "Warranties"
        ordering = ["-expiry_date"]
        constraints = [
            models.CheckConstraint(
                check=models.Q(product__isnull=False) | models.Q(service__isnull=False),
                name="warranty_has_product_or_service",
            )
        ]

    def __str__(self):
        item = self.product or self.service
        return f"Warranty for {item} - expires {self.expiry_date}"

    @property
    def is_valid(self):
        """Check if warranty is still valid."""
        from django.utils import timezone
        return self.expiry_date >= timezone.now().date()
