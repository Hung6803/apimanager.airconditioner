"""
Tests for OTP service.
"""
import pytest
from services.otp_service import MockOTPService, OTPService


class TestMockOTPService:
    """Test MockOTPService implementation."""

    @pytest.mark.asyncio
    async def test_send_otp_success(self):
        """Mock OTP send always succeeds."""
        service = MockOTPService()
        result = await service.send_otp("0901234567")
        assert result.success is True
        assert result.message == "OTP sent (mock)"
        assert result.request_id is not None

    @pytest.mark.asyncio
    async def test_verify_otp_correct_code(self):
        """Mock OTP verify with correct code."""
        service = MockOTPService()
        result = await service.verify_otp("0901234567", "123456")
        assert result.success is True
        assert result.message == "Verified"

    @pytest.mark.asyncio
    async def test_verify_otp_wrong_code(self):
        """Mock OTP verify with wrong code."""
        service = MockOTPService()
        result = await service.verify_otp("0901234567", "000000")
        assert result.success is False
        assert result.message == "Invalid OTP code"

    def test_generate_code_length(self):
        """Generate code with correct length."""
        code = OTPService.generate_code(6)
        assert len(code) == 6
        assert code.isdigit()

    def test_generate_code_different(self):
        """Generate different codes each time."""
        codes = [OTPService.generate_code() for _ in range(10)]
        # Not all should be the same
        assert len(set(codes)) > 1


@pytest.mark.django_db
class TestOTPRequestModel:
    """Test OTPRequest model methods."""

    def test_create_otp(self):
        """Create OTP with expiration."""
        from apps.notifications.models import OTPRequest
        from django.utils import timezone

        otp = OTPRequest.create_otp(
            phone="0901234567",
            code="123456",
            request_id="test-123",
            ttl_minutes=5,
        )
        assert otp.phone == "0901234567"
        assert otp.code == "123456"
        assert otp.is_used is False
        assert otp.expires_at > timezone.now()

    def test_get_valid_otp(self):
        """Get valid OTP for phone."""
        from apps.notifications.models import OTPRequest
        import time

        OTPRequest.create_otp(phone="0901111111", code="111111")
        time.sleep(0.01)  # Small delay to ensure different timestamps
        OTPRequest.create_otp(phone="0901111111", code="222222")

        otp = OTPRequest.get_valid_otp("0901111111")
        assert otp is not None
        assert otp.code == "222222"  # Latest

    def test_get_valid_otp_excludes_used(self):
        """Get valid OTP excludes used ones."""
        from apps.notifications.models import OTPRequest

        otp1 = OTPRequest.create_otp(phone="0902222222", code="111111")
        otp1.mark_used()
        OTPRequest.create_otp(phone="0902222222", code="222222")

        otp = OTPRequest.get_valid_otp("0902222222")
        assert otp.code == "222222"

    def test_is_expired(self):
        """Check OTP expiration."""
        from apps.notifications.models import OTPRequest
        from django.utils import timezone
        from datetime import timedelta

        # Not expired
        otp = OTPRequest.create_otp(phone="0903333333", code="123456")
        assert otp.is_expired is False

        # Expired
        otp.expires_at = timezone.now() - timedelta(minutes=1)
        otp.save()
        assert otp.is_expired is True

    def test_increment_attempts(self):
        """Increment failed attempts."""
        from apps.notifications.models import OTPRequest

        otp = OTPRequest.create_otp(phone="0904444444", code="123456")
        assert otp.attempts == 0

        otp.increment_attempts()
        assert otp.attempts == 1

        otp.increment_attempts()
        assert otp.attempts == 2
