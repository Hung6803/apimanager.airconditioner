"""
Business logic services for AC Management System.
"""
from django.conf import settings
from .otp_service import OTPService, MockOTPService, ZaloOTPService


# Singleton instance storage
_otp_service_instance: OTPService | None = None


def get_otp_service() -> OTPService:
    """
    Factory function for OTP service.

    Returns MockOTPService in DEBUG mode or when USE_MOCK_OTP_SERVICE is True.
    Returns ZaloOTPService in production.
    """
    global _otp_service_instance

    if _otp_service_instance is None:
        if getattr(settings, "DEBUG", True) or getattr(settings, "USE_MOCK_OTP_SERVICE", False):
            _otp_service_instance = MockOTPService()
        else:
            _otp_service_instance = ZaloOTPService(
                api_key=getattr(settings, "ZALO_OTP_API_KEY", ""),
                api_secret=getattr(settings, "ZALO_OTP_API_SECRET", ""),
            )

    return _otp_service_instance


def reset_otp_service():
    """Reset the OTP service instance (for testing)."""
    global _otp_service_instance
    _otp_service_instance = None


__all__ = [
    "get_otp_service",
    "reset_otp_service",
    "OTPService",
    "MockOTPService",
    "ZaloOTPService",
]
