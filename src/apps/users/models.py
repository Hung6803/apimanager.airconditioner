"""
User models for AC Management System.
"""
from django.contrib.auth.models import AbstractUser
from django.db import models
from apps.core.models import TimeStampedModel


class UserRole(models.TextChoices):
    """User role choices."""
    CUSTOMER = "customer", "Customer"
    STAFF = "staff", "Staff"
    ADMIN = "admin", "Admin"


class User(AbstractUser, TimeStampedModel):
    """Custom user model with role-based access."""

    role = models.CharField(
        max_length=20,
        choices=UserRole.choices,
        default=UserRole.CUSTOMER,
    )
    phone = models.CharField(max_length=15, unique=True, null=True, blank=True)
    is_phone_verified = models.BooleanField(default=False)

    class Meta:
        db_table = "users"
        verbose_name = "User"
        verbose_name_plural = "Users"

    def __str__(self):
        return f"{self.username} ({self.role})"

    @property
    def is_customer(self):
        return self.role == UserRole.CUSTOMER

    @property
    def is_staff_member(self):
        return self.role == UserRole.STAFF

    @property
    def is_admin_user(self):
        return self.role == UserRole.ADMIN


class CustomerProfile(TimeStampedModel):
    """Extended profile for customer users."""

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="customer_profile",
    )
    default_address = models.TextField(blank=True)
    district = models.CharField(max_length=100, blank=True)
    city = models.CharField(max_length=100, blank=True)
    notes = models.TextField(blank=True)

    class Meta:
        db_table = "customer_profiles"
        verbose_name = "Customer Profile"
        verbose_name_plural = "Customer Profiles"

    def __str__(self):
        return f"Customer: {self.user.username}"


class StaffProfile(TimeStampedModel):
    """Extended profile for staff users with skills and availability."""

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="staff_profile",
    )
    employee_code = models.CharField(max_length=20, unique=True)
    skills = models.JSONField(default=list)  # ["installation", "repair", "maintenance"]
    certifications = models.JSONField(default=list)
    is_available = models.BooleanField(default=True)
    max_daily_jobs = models.PositiveIntegerField(default=4)
    hourly_rate = models.DecimalField(max_digits=10, decimal_places=0, default=0)  # VND

    class Meta:
        db_table = "staff_profiles"
        verbose_name = "Staff Profile"
        verbose_name_plural = "Staff Profiles"

    def __str__(self):
        return f"Staff: {self.employee_code} - {self.user.username}"
