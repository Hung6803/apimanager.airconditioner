"""
Tests for authentication endpoints.
"""
import pytest
from apps.users.models import User, UserRole
from apps.notifications.models import OTPRequest
from django.utils import timezone
from datetime import timedelta


@pytest.mark.django_db
class TestOTPSendEndpoint:
    """Test OTP send endpoint."""

    def test_send_otp_valid_phone(self, api_client):
        """Send OTP with valid phone number."""
        import json

        response = api_client.post(
            "/api/v1/auth/otp/send",
            data=json.dumps({"phone": "0901234567"}),
            content_type="application/json",
        )
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert data["message"] == "OTP sent successfully"

    def test_send_otp_valid_phone_with_country_code(self, api_client):
        """Send OTP with +84 country code."""
        import json

        response = api_client.post(
            "/api/v1/auth/otp/send",
            data=json.dumps({"phone": "+84901234567"}),
            content_type="application/json",
        )
        assert response.status_code == 200

    def test_send_otp_invalid_phone(self, api_client):
        """Reject invalid phone format."""
        import json

        response = api_client.post(
            "/api/v1/auth/otp/send",
            data=json.dumps({"phone": "invalid"}),
            content_type="application/json",
        )
        assert response.status_code == 422  # Validation error

    def test_send_otp_creates_record(self, api_client):
        """OTP request creates database record."""
        import json

        response = api_client.post(
            "/api/v1/auth/otp/send",
            data=json.dumps({"phone": "0909876543"}),
            content_type="application/json",
        )
        assert response.status_code == 200
        assert OTPRequest.objects.filter(phone="0909876543").exists()


@pytest.mark.django_db
class TestOTPVerifyEndpoint:
    """Test OTP verification endpoint."""

    def test_verify_otp_success(self, api_client):
        """Verify OTP with correct code returns tokens."""
        phone = "0901111111"
        # Create OTP record with mock code
        OTPRequest.create_otp(phone=phone, code="123456")

        response = api_client.post(
            "/api/v1/auth/otp/verify",
            data={"phone": phone, "code": "123456"},
            content_type="application/json",
        )
        assert response.status_code == 200
        data = response.json()
        assert "access" in data
        assert "refresh" in data

    def test_verify_otp_creates_user(self, api_client):
        """Verify OTP creates new customer user."""
        phone = "0902222222"
        OTPRequest.create_otp(phone=phone, code="123456")

        response = api_client.post(
            "/api/v1/auth/otp/verify",
            data={"phone": phone, "code": "123456"},
            content_type="application/json",
        )
        assert response.status_code == 200

        # User should be created
        user = User.objects.get(phone=phone)
        assert user.role == UserRole.CUSTOMER
        assert user.is_phone_verified is True

    def test_verify_otp_wrong_code(self, api_client):
        """Reject wrong OTP code."""
        phone = "0903333333"
        OTPRequest.create_otp(phone=phone, code="123456")

        response = api_client.post(
            "/api/v1/auth/otp/verify",
            data={"phone": phone, "code": "000000"},
            content_type="application/json",
        )
        assert response.status_code == 400
        assert "Invalid OTP" in response.json()["error"]

    def test_verify_otp_expired(self, api_client):
        """Reject expired OTP."""
        phone = "0904444444"
        otp = OTPRequest.objects.create(
            phone=phone,
            code="123456",
            expires_at=timezone.now() - timedelta(minutes=10),
        )

        response = api_client.post(
            "/api/v1/auth/otp/verify",
            data={"phone": phone, "code": "123456"},
            content_type="application/json",
        )
        assert response.status_code == 400

    def test_verify_otp_already_used(self, api_client):
        """Reject already used OTP."""
        phone = "0905555555"
        OTPRequest.objects.create(
            phone=phone,
            code="123456",
            expires_at=timezone.now() + timedelta(minutes=5),
            is_used=True,
        )

        response = api_client.post(
            "/api/v1/auth/otp/verify",
            data={"phone": phone, "code": "123456"},
            content_type="application/json",
        )
        assert response.status_code == 400


@pytest.mark.django_db
class TestLoginEndpoint:
    """Test staff/admin login endpoint."""

    def test_login_staff_success(self, api_client):
        """Staff login with valid credentials."""
        user = User.objects.create_user(
            username="staff1",
            password="testpass123",
            role=UserRole.STAFF,
        )

        response = api_client.post(
            "/api/v1/auth/login",
            data={"username": "staff1", "password": "testpass123"},
            content_type="application/json",
        )
        assert response.status_code == 200
        data = response.json()
        assert "access" in data
        assert "refresh" in data

    def test_login_admin_success(self, api_client):
        """Admin login with valid credentials."""
        user = User.objects.create_user(
            username="admin1",
            password="testpass123",
            role=UserRole.ADMIN,
        )

        response = api_client.post(
            "/api/v1/auth/login",
            data={"username": "admin1", "password": "testpass123"},
            content_type="application/json",
        )
        assert response.status_code == 200

    def test_login_customer_rejected(self, api_client):
        """Customer cannot use login endpoint."""
        user = User.objects.create_user(
            username="customer1",
            password="testpass123",
            role=UserRole.CUSTOMER,
        )

        response = api_client.post(
            "/api/v1/auth/login",
            data={"username": "customer1", "password": "testpass123"},
            content_type="application/json",
        )
        assert response.status_code == 401
        assert "OTP" in response.json()["error"]

    def test_login_wrong_password(self, api_client):
        """Reject wrong password."""
        user = User.objects.create_user(
            username="staff2",
            password="testpass123",
            role=UserRole.STAFF,
        )

        response = api_client.post(
            "/api/v1/auth/login",
            data={"username": "staff2", "password": "wrongpass"},
            content_type="application/json",
        )
        assert response.status_code == 401

    def test_login_inactive_user(self, api_client):
        """Reject inactive user."""
        user = User.objects.create_user(
            username="inactive",
            password="testpass123",
            role=UserRole.STAFF,
            is_active=False,
        )

        response = api_client.post(
            "/api/v1/auth/login",
            data={"username": "inactive", "password": "testpass123"},
            content_type="application/json",
        )
        assert response.status_code == 401


@pytest.mark.django_db
class TestRefreshTokenEndpoint:
    """Test token refresh endpoint."""

    def test_refresh_token_success(self, api_client):
        """Refresh with valid token."""
        from ninja_jwt.tokens import RefreshToken
        import json

        user = User.objects.create_user(
            username="refreshuser",
            password="testpass123",
            role=UserRole.STAFF,
        )
        refresh = RefreshToken.for_user(user)

        response = api_client.post(
            "/api/v1/auth/refresh",
            data=json.dumps({"refresh_token": str(refresh)}),
            content_type="application/json",
        )
        assert response.status_code == 200
        data = response.json()
        assert "access" in data

    def test_refresh_token_invalid(self, api_client):
        """Reject invalid refresh token."""
        import json

        response = api_client.post(
            "/api/v1/auth/refresh",
            data=json.dumps({"refresh_token": "invalid-token"}),
            content_type="application/json",
        )
        assert response.status_code == 400


@pytest.mark.django_db
class TestMeEndpoint:
    """Test current user endpoint."""

    def test_get_me_authenticated(self, api_client, auth_headers):
        """Get current user info when authenticated."""
        response = api_client.get(
            "/api/v1/auth/me",
            **auth_headers,
        )
        assert response.status_code == 200
        data = response.json()
        assert "username" in data
        assert "role" in data

    def test_get_me_unauthenticated(self, api_client):
        """Reject unauthenticated request."""
        response = api_client.get("/api/v1/auth/me")
        assert response.status_code == 401
