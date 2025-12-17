"""
Tests for user models.
"""
import pytest
from apps.users.models import User, UserRole, CustomerProfile, StaffProfile


@pytest.mark.django_db
class TestUserModel:
    """Test User model."""

    def test_create_customer_user(self):
        """Test creating a customer user."""
        user = User.objects.create_user(
            username="customer1",
            password="testpass123",
            phone="0901234567",
            role=UserRole.CUSTOMER,
        )
        assert user.username == "customer1"
        assert user.role == UserRole.CUSTOMER
        assert user.is_customer is True
        assert user.is_staff_member is False
        assert user.is_admin_user is False

    def test_create_staff_user(self):
        """Test creating a staff user."""
        user = User.objects.create_user(
            username="staff1",
            password="testpass123",
            role=UserRole.STAFF,
        )
        assert user.role == UserRole.STAFF
        assert user.is_staff_member is True

    def test_create_admin_user(self):
        """Test creating an admin user."""
        user = User.objects.create_user(
            username="admin1",
            password="testpass123",
            role=UserRole.ADMIN,
        )
        assert user.role == UserRole.ADMIN
        assert user.is_admin_user is True

    def test_user_str(self):
        """Test user string representation."""
        user = User.objects.create_user(
            username="testuser",
            password="testpass123",
            role=UserRole.CUSTOMER,
        )
        assert str(user) == "testuser (customer)"

    def test_user_has_uuid_pk(self):
        """Test user has UUID primary key."""
        user = User.objects.create_user(
            username="uuidtest",
            password="testpass123",
        )
        assert user.id is not None
        assert len(str(user.id)) == 36  # UUID format


@pytest.mark.django_db
class TestCustomerProfile:
    """Test CustomerProfile model."""

    def test_create_customer_profile(self):
        """Test creating a customer profile."""
        user = User.objects.create_user(
            username="customer1",
            password="testpass123",
            role=UserRole.CUSTOMER,
        )
        profile = CustomerProfile.objects.create(
            user=user,
            default_address="123 Test St",
            district="District 1",
            city="Ho Chi Minh",
        )
        assert profile.user == user
        assert profile.default_address == "123 Test St"
        assert str(profile) == "Customer: customer1"


@pytest.mark.django_db
class TestStaffProfile:
    """Test StaffProfile model."""

    def test_create_staff_profile(self):
        """Test creating a staff profile."""
        user = User.objects.create_user(
            username="staff1",
            password="testpass123",
            role=UserRole.STAFF,
        )
        profile = StaffProfile.objects.create(
            user=user,
            employee_code="EMP001",
            skills=["installation", "repair"],
            certifications=["HVAC Certified"],
            max_daily_jobs=5,
        )
        assert profile.user == user
        assert profile.employee_code == "EMP001"
        assert "installation" in profile.skills
        assert profile.max_daily_jobs == 5
        assert str(profile) == "Staff: EMP001 - staff1"
