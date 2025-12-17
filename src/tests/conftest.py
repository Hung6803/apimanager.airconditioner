"""
Pytest fixtures for AC Management System tests.
"""
import pytest
from django.test import Client
from ninja_jwt.tokens import RefreshToken


@pytest.fixture(autouse=True)
def reset_services():
    """Reset service singletons before each test."""
    from services import reset_otp_service
    reset_otp_service()
    yield
    reset_otp_service()


@pytest.fixture
def api_client():
    """Return Django test client."""
    return Client()


@pytest.fixture
def db_access(db):
    """Enable database access for tests."""
    pass


@pytest.fixture
def test_user(db):
    """Create a test user for authentication tests."""
    from apps.users.models import User, UserRole

    return User.objects.create_user(
        username="testuser",
        password="testpass123",
        role=UserRole.STAFF,
        phone="0901234567",
        is_phone_verified=True,
    )


@pytest.fixture
def auth_headers(test_user):
    """Return authorization headers with JWT token."""
    refresh = RefreshToken.for_user(test_user)
    return {"HTTP_AUTHORIZATION": f"Bearer {refresh.access_token}"}
