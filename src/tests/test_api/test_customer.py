"""
Tests for customer API endpoints.
"""
import pytest
import json
from decimal import Decimal
from apps.users.models import User, UserRole, CustomerProfile
from apps.products.models import Product, Service, ProductCategory, ServiceType, Warranty
from apps.orders.models import Order, OrderItem, OrderStatus
from django.utils import timezone
from datetime import timedelta


@pytest.fixture
def customer_user(db):
    """Create a customer user for testing."""
    return User.objects.create_user(
        username="customer1",
        password="testpass123",
        role=UserRole.CUSTOMER,
        phone="0901234567",
        is_phone_verified=True,
    )


@pytest.fixture
def customer_headers(customer_user):
    """Return authorization headers for customer."""
    from ninja_jwt.tokens import RefreshToken
    refresh = RefreshToken.for_user(customer_user)
    return {"HTTP_AUTHORIZATION": f"Bearer {refresh.access_token}"}


@pytest.fixture
def sample_product(db):
    """Create a sample product."""
    return Product.objects.create(
        name="AC Unit 12000 BTU",
        category=ProductCategory.AC_UNIT,
        brand="Daikin",
        model_number="FTNE-12MV1",
        price=12000000,
        warranty_months=24,
        stock_quantity=10,
    )


@pytest.fixture
def sample_service(db):
    """Create a sample service."""
    return Service.objects.create(
        name="AC Installation",
        service_type=ServiceType.INSTALLATION,
        base_price=500000,
        estimated_duration_mins=120,
    )


@pytest.mark.django_db
class TestProductCatalog:
    """Test product catalog endpoints."""

    def test_list_products_no_auth(self, api_client, sample_product):
        """List products without authentication."""
        response = api_client.get("/api/v1/customer/products")
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert len(data["items"]) >= 1
        assert data["items"][0]["name"] == "AC Unit 12000 BTU"

    def test_list_products_filter_category(self, api_client, sample_product):
        """Filter products by category."""
        response = api_client.get("/api/v1/customer/products?category=ac_unit")
        assert response.status_code == 200
        data = response.json()
        assert len(data["items"]) >= 1

    def test_list_products_filter_brand(self, api_client, sample_product):
        """Filter products by brand."""
        response = api_client.get("/api/v1/customer/products?brand=Daikin")
        assert response.status_code == 200
        data = response.json()
        assert len(data["items"]) >= 1


@pytest.mark.django_db
class TestServiceCatalog:
    """Test service catalog endpoints."""

    def test_list_services_no_auth(self, api_client, sample_service):
        """List services without authentication."""
        response = api_client.get("/api/v1/customer/services")
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert len(data["items"]) >= 1

    def test_list_services_filter_type(self, api_client, sample_service):
        """Filter services by type."""
        response = api_client.get("/api/v1/customer/services?service_type=installation")
        assert response.status_code == 200
        data = response.json()
        assert len(data["items"]) >= 1


@pytest.mark.django_db
class TestCustomerOrders:
    """Test customer order endpoints."""

    def test_create_order_with_product(self, api_client, customer_headers, sample_product):
        """Create order with product."""
        payload = {
            "items": [{"product_id": str(sample_product.id), "quantity": 1}],
            "address": {
                "address": "123 Test Street",
                "district": "District 1",
                "city": "Ho Chi Minh",
                "contact_phone": "0901234567",
            },
            "notes": "Test order",
        }
        response = api_client.post(
            "/api/v1/customer/orders",
            data=json.dumps(payload),
            content_type="application/json",
            **customer_headers,
        )
        assert response.status_code == 201
        data = response.json()
        assert "order_number" in data
        assert data["status"] == "pending"
        assert Decimal(data["total"]) == sample_product.price

    def test_create_order_with_service(self, api_client, customer_headers, sample_service):
        """Create order with service."""
        payload = {
            "items": [{"service_id": str(sample_service.id), "quantity": 1}],
            "address": {
                "address": "456 Test Ave",
                "district": "District 7",
                "city": "Ho Chi Minh",
                "contact_phone": "0909876543",
            },
        }
        response = api_client.post(
            "/api/v1/customer/orders",
            data=json.dumps(payload),
            content_type="application/json",
            **customer_headers,
        )
        assert response.status_code == 201
        data = response.json()
        assert Decimal(data["total"]) == sample_service.base_price

    def test_create_order_requires_auth(self, api_client, sample_product):
        """Creating order requires authentication."""
        payload = {
            "items": [{"product_id": str(sample_product.id)}],
            "address": {
                "address": "123 Test",
                "district": "D1",
                "city": "HCM",
                "contact_phone": "0901234567",
            },
        }
        response = api_client.post(
            "/api/v1/customer/orders",
            data=json.dumps(payload),
            content_type="application/json",
        )
        assert response.status_code == 401

    def test_list_orders(self, api_client, customer_headers, customer_user, sample_service):
        """List customer's orders."""
        # Create an order first
        Order.objects.create(
            customer=customer_user,
            order_number="ORD-TEST001",
            address="123 Test",
            district="D1",
            city="HCM",
            contact_phone="0901234567",
            total=500000,
        )
        response = api_client.get("/api/v1/customer/orders", **customer_headers)
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert len(data["items"]) >= 1

    def test_get_order_detail(self, api_client, customer_headers, customer_user):
        """Get order details."""
        order = Order.objects.create(
            customer=customer_user,
            order_number="ORD-DETAIL1",
            address="123 Test",
            district="D1",
            city="HCM",
            contact_phone="0901234567",
            total=500000,
        )
        response = api_client.get(f"/api/v1/customer/orders/{order.id}", **customer_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["order_number"] == "ORD-DETAIL1"

    def test_cancel_pending_order(self, api_client, customer_headers, customer_user):
        """Cancel a pending order."""
        order = Order.objects.create(
            customer=customer_user,
            order_number="ORD-CANCEL1",
            status=OrderStatus.PENDING,
            address="123 Test",
            district="D1",
            city="HCM",
            contact_phone="0901234567",
        )
        response = api_client.post(
            f"/api/v1/customer/orders/{order.id}/cancel",
            **customer_headers,
        )
        assert response.status_code == 200
        order.refresh_from_db()
        assert order.status == OrderStatus.CANCELLED

    def test_cannot_cancel_in_progress_order(self, api_client, customer_headers, customer_user):
        """Cannot cancel an in-progress order."""
        order = Order.objects.create(
            customer=customer_user,
            order_number="ORD-INPROG1",
            status=OrderStatus.IN_PROGRESS,
            address="123 Test",
            district="D1",
            city="HCM",
            contact_phone="0901234567",
        )
        response = api_client.post(
            f"/api/v1/customer/orders/{order.id}/cancel",
            **customer_headers,
        )
        assert response.status_code == 400


@pytest.mark.django_db
class TestCustomerProfile:
    """Test customer profile endpoints."""

    def test_get_profile(self, api_client, customer_headers, customer_user):
        """Get customer profile."""
        CustomerProfile.objects.create(
            user=customer_user,
            default_address="Default Street",
            district="District 3",
            city="Ho Chi Minh",
        )
        response = api_client.get("/api/v1/customer/profile", **customer_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["default_address"] == "Default Street"
        assert data["phone"] == "0901234567"

    def test_update_profile(self, api_client, customer_headers, customer_user):
        """Update customer profile."""
        CustomerProfile.objects.create(user=customer_user)
        payload = {
            "default_address": "New Address",
            "district": "District 5",
            "city": "Da Nang",
        }
        response = api_client.patch(
            "/api/v1/customer/profile",
            data=json.dumps(payload),
            content_type="application/json",
            **customer_headers,
        )
        assert response.status_code == 200
        data = response.json()
        assert data["default_address"] == "New Address"


@pytest.mark.django_db
class TestCustomerWarranties:
    """Test customer warranty endpoints."""

    def test_list_warranties(self, api_client, customer_headers, customer_user, sample_product):
        """List customer's warranties."""
        Warranty.objects.create(
            customer=customer_user,
            product=sample_product,
            serial_number="SN-123456",
            purchase_date=timezone.now().date(),
            expiry_date=timezone.now().date() + timedelta(days=365),
        )
        response = api_client.get("/api/v1/customer/warranties", **customer_headers)
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 1
        assert data[0]["serial_number"] == "SN-123456"

    def test_list_warranties_excludes_expired(self, api_client, customer_headers, customer_user, sample_product):
        """List warranties excludes expired by default."""
        Warranty.objects.create(
            customer=customer_user,
            product=sample_product,
            serial_number="SN-EXPIRED",
            purchase_date=timezone.now().date() - timedelta(days=400),
            expiry_date=timezone.now().date() - timedelta(days=35),
        )
        response = api_client.get("/api/v1/customer/warranties", **customer_headers)
        assert response.status_code == 200
        data = response.json()
        # Should not include expired warranty
        for warranty in data:
            assert warranty["serial_number"] != "SN-EXPIRED"
