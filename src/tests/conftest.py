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


@pytest.fixture
def customer_user(db):
    """Create a customer user for tests."""
    from apps.users.models import User, UserRole, CustomerProfile

    user = User.objects.create_user(
        username="customer@test.com",
        phone="0909876543",
        password="testpass123",
        role=UserRole.CUSTOMER,
        is_phone_verified=True,
    )
    CustomerProfile.objects.create(user=user)
    return user


@pytest.fixture
def staff_user(db):
    """Create a staff user for tests."""
    from apps.users.models import User, UserRole, StaffProfile

    user = User.objects.create_user(
        username="staff1",
        password="testpass123",
        role=UserRole.STAFF,
    )
    StaffProfile.objects.create(
        user=user,
        employee_code="EMP001",
        skills=["installation", "repair"],
    )
    return user


@pytest.fixture
def admin_user(db):
    """Create an admin user for tests."""
    from apps.users.models import User, UserRole

    return User.objects.create_user(
        username="admin",
        password="testpass123",
        role=UserRole.ADMIN,
    )


@pytest.fixture
def auth_headers_customer(customer_user):
    """Return auth headers for customer."""
    refresh = RefreshToken.for_user(customer_user)
    return {"HTTP_AUTHORIZATION": f"Bearer {refresh.access_token}"}


@pytest.fixture
def auth_headers_staff(staff_user):
    """Return auth headers for staff."""
    refresh = RefreshToken.for_user(staff_user)
    return {"HTTP_AUTHORIZATION": f"Bearer {refresh.access_token}"}


@pytest.fixture
def auth_headers_admin(admin_user):
    """Return auth headers for admin."""
    refresh = RefreshToken.for_user(admin_user)
    return {"HTTP_AUTHORIZATION": f"Bearer {refresh.access_token}"}


@pytest.fixture
def sample_product(db):
    """Create a sample product."""
    from apps.products.models import Product, ProductCategory

    return Product.objects.create(
        name="Test AC Unit",
        category=ProductCategory.AC_UNIT,
        brand="TestBrand",
        model_number="TB-001",
        price=15000000,
        warranty_months=24,
    )


@pytest.fixture
def sample_service(db):
    """Create a sample service with skills."""
    from apps.products.models import Service, ServiceType, Skill

    # Create skill first
    skill, _ = Skill.objects.get_or_create(name="installation", defaults={"description": "Installation skill"})

    service = Service.objects.create(
        name="AC Installation",
        service_type=ServiceType.INSTALLATION,
        base_price=500000,
        estimated_duration_mins=120,
    )
    # Add skill via M2M relationship
    service.skills.add(skill)
    return service


@pytest.fixture
def sample_order(db, customer_user, sample_service):
    """Create a sample order."""
    from apps.orders.models import Order

    return Order.objects.create(
        customer=customer_user,
        order_number="ORD-TEST001",
        address="123 Test Street",
        district="District 1",
        city="Ho Chi Minh",
        contact_phone="0901234567",
        total=500000,
    )
