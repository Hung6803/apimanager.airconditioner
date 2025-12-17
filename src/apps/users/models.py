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
