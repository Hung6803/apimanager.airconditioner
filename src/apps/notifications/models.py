"""
Notification models for AC Management System.
OTP request tracking and notification history.
"""
from django.db import models
from django.utils import timezone
from datetime import timedelta
from apps.core.models import TimeStampedModel


class OTPRequest(TimeStampedModel):
    """Track OTP requests for rate limiting and verification."""

    phone = models.CharField(max_length=15, db_index=True)
    code = models.CharField(max_length=10)
    request_id = models.CharField(max_length=100, blank=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)
    is_verified = models.BooleanField(default=False)
    attempts = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = "otp_requests"
        verbose_name = "OTP Request"
        verbose_name_plural = "OTP Requests"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["phone", "is_used", "expires_at"]),
        ]

    def __str__(self):
        return f"OTP for {self.phone} - {'Used' if self.is_used else 'Pending'}"

    @property
    def is_expired(self) -> bool:
        """Check if OTP has expired."""
        return timezone.now() > self.expires_at

    @property
    def is_valid(self) -> bool:
        """Check if OTP is still valid for verification."""
        return not self.is_used and not self.is_expired and self.attempts < 3

    def mark_used(self):
        """Mark OTP as used after successful verification."""
        self.is_used = True
        self.is_verified = True
        self.save(update_fields=["is_used", "is_verified", "updated_at"])

    def increment_attempts(self):
        """Increment failed verification attempts."""
        self.attempts += 1
        self.save(update_fields=["attempts", "updated_at"])

    @classmethod
    def create_otp(cls, phone: str, code: str, request_id: str = "", ttl_minutes: int = 5):
        """Create new OTP request with expiration."""
        return cls.objects.create(
            phone=phone,
            code=code,
            request_id=request_id,
            expires_at=timezone.now() + timedelta(minutes=ttl_minutes),
        )

    @classmethod
    def get_valid_otp(cls, phone: str):
        """Get the latest valid (unused, unexpired) OTP for phone."""
        return cls.objects.filter(
            phone=phone,
            is_used=False,
            expires_at__gt=timezone.now(),
            attempts__lt=3,
        ).order_by("-created_at").first()
