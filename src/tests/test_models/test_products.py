"""
Tests for product and service models.
"""
import pytest
from datetime import date, timedelta
from apps.users.models import User, UserRole
from apps.products.models import (
    Product,
    ProductCategory,
    Service,
    ServiceType,
    Warranty,
)


@pytest.mark.django_db
class TestProductModel:
    """Test Product model."""

    def test_create_product(self):
        """Test creating a product."""
        product = Product.objects.create(
            name="Split AC 9000BTU",
            category=ProductCategory.AC_UNIT,
            brand="Daikin",
            model_number="FTKC25UAVMV",
            price=12000000,
            warranty_months=24,
            stock_quantity=10,
        )
        assert product.name == "Split AC 9000BTU"
        assert product.category == ProductCategory.AC_UNIT
        assert product.price == 12000000
        assert product.warranty_months == 24

    def test_product_str(self):
        """Test product string representation."""
        product = Product.objects.create(
            name="Window AC",
            category=ProductCategory.AC_UNIT,
            brand="Panasonic",
            model_number="CW-XC95VKH",
            price=8000000,
        )
        assert str(product) == "Panasonic Window AC (CW-XC95VKH)"

    def test_product_soft_delete(self):
        """Test product soft delete."""
        product = Product.objects.create(
            name="Test Product",
            category=ProductCategory.PART,
            brand="Generic",
            model_number="TEST001",
            price=100000,
        )
        assert Product.objects.count() == 1

        product.soft_delete()

        # Default manager excludes soft-deleted
        assert Product.objects.count() == 0
        # all_objects includes soft-deleted
        assert Product.all_objects.count() == 1

    def test_product_restore(self):
        """Test restoring soft-deleted product."""
        product = Product.objects.create(
            name="Restore Test",
            category=ProductCategory.ACCESSORY,
            brand="Generic",
            model_number="REST001",
            price=50000,
        )
        product.soft_delete()
        assert Product.objects.count() == 0

        # Get from all_objects and restore
        product = Product.all_objects.get(model_number="REST001")
        product.restore()
        assert Product.objects.count() == 1


@pytest.mark.django_db
class TestServiceModel:
    """Test Service model."""

    def test_create_service(self):
        """Test creating a service with skills."""
        from apps.products.models import Skill
        # Create skills first
        skill = Skill.objects.create(name="installation", description="Installation skill")
        service = Service.objects.create(
            name="AC Installation",
            service_type=ServiceType.INSTALLATION,
            base_price=500000,
            estimated_duration_mins=120,
        )
        # Add skill via M2M relationship
        service.skills.add(skill)
        assert service.name == "AC Installation"
        assert service.service_type == ServiceType.INSTALLATION
        assert service.base_price == 500000
        assert service.skills.count() == 1
        assert service.skills.first().name == "installation"

    def test_service_str(self):
        """Test service string representation."""
        service = Service.objects.create(
            name="Regular Maintenance",
            service_type=ServiceType.MAINTENANCE,
            base_price=200000,
        )
        assert str(service) == "Regular Maintenance (Maintenance)"


@pytest.mark.django_db
class TestWarrantyModel:
    """Test Warranty model."""

    def test_create_product_warranty(self):
        """Test creating a warranty for a product."""
        user = User.objects.create_user(
            username="customer1",
            password="testpass123",
            role=UserRole.CUSTOMER,
        )
        product = Product.objects.create(
            name="Test AC",
            category=ProductCategory.AC_UNIT,
            brand="Test",
            model_number="T001",
            price=10000000,
        )
        warranty = Warranty.objects.create(
            customer=user,
            product=product,
            serial_number="SN123456",
            purchase_date=date.today(),
            expiry_date=date.today() + timedelta(days=365),
        )
        assert warranty.customer == user
        assert warranty.product == product
        assert warranty.serial_number == "SN123456"

    def test_create_service_warranty(self):
        """Test creating a warranty for a service."""
        user = User.objects.create_user(
            username="customer2",
            password="testpass123",
            role=UserRole.CUSTOMER,
        )
        service = Service.objects.create(
            name="Repair Service",
            service_type=ServiceType.REPAIR,
            base_price=300000,
        )
        warranty = Warranty.objects.create(
            customer=user,
            service=service,
            purchase_date=date.today(),
            expiry_date=date.today() + timedelta(days=90),
        )
        assert warranty.service == service
        assert warranty.product is None

    def test_warranty_is_valid(self):
        """Test warranty validity check."""
        user = User.objects.create_user(
            username="customer3",
            password="testpass123",
        )
        product = Product.objects.create(
            name="Test",
            category=ProductCategory.AC_UNIT,
            brand="Test",
            model_number="T002",
            price=1000000,
        )
        # Valid warranty
        valid_warranty = Warranty.objects.create(
            customer=user,
            product=product,
            purchase_date=date.today(),
            expiry_date=date.today() + timedelta(days=30),
        )
        assert valid_warranty.is_valid is True

        # Expired warranty
        expired_warranty = Warranty.objects.create(
            customer=user,
            product=product,
            purchase_date=date.today() - timedelta(days=400),
            expiry_date=date.today() - timedelta(days=30),
        )
        assert expired_warranty.is_valid is False
