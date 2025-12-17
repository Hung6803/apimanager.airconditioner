"""
Tests for scheduling models.
"""
import pytest
from apps.scheduling.models import Equipment, ServiceEquipment
from apps.products.models import Service, ServiceType


@pytest.mark.django_db
class TestEquipmentModel:
    """Test Equipment model."""

    def test_create_equipment(self):
        """Test creating equipment."""
        equipment = Equipment.objects.create(
            name="Vacuum Pump",
            code="TOOL-VP001",
            description="Industrial vacuum pump for AC servicing",
            quantity_available=3,
        )
        assert equipment.name == "Vacuum Pump"
        assert equipment.code == "TOOL-VP001"
        assert equipment.quantity_available == 3

    def test_equipment_str(self):
        """Test equipment string representation."""
        equipment = Equipment.objects.create(
            name="Refrigerant Gauge",
            code="TOOL-RG001",
        )
        assert str(equipment) == "TOOL-RG001 - Refrigerant Gauge"

    def test_equipment_soft_delete(self):
        """Test equipment soft delete."""
        equipment = Equipment.objects.create(
            name="Test Tool",
            code="TOOL-TEST",
        )
        assert Equipment.objects.count() == 1

        equipment.soft_delete()
        assert Equipment.objects.count() == 0
        assert Equipment.all_objects.count() == 1


@pytest.mark.django_db
class TestServiceEquipmentModel:
    """Test ServiceEquipment model."""

    def test_create_service_equipment(self):
        """Test linking service to equipment."""
        service = Service.objects.create(
            name="AC Installation",
            service_type=ServiceType.INSTALLATION,
            base_price=500000,
        )
        equipment = Equipment.objects.create(
            name="Drill",
            code="TOOL-DRILL",
        )
        service_equipment = ServiceEquipment.objects.create(
            service=service,
            equipment=equipment,
            quantity_required=1,
        )
        assert service_equipment.service == service
        assert service_equipment.equipment == equipment
        assert service_equipment.quantity_required == 1

    def test_service_equipment_str(self):
        """Test service equipment string representation."""
        service = Service.objects.create(
            name="Maintenance",
            service_type=ServiceType.MAINTENANCE,
            base_price=200000,
        )
        equipment = Equipment.objects.create(
            name="Filter Kit",
            code="TOOL-FK001",
        )
        service_equipment = ServiceEquipment.objects.create(
            service=service,
            equipment=equipment,
            quantity_required=2,
        )
        assert str(service_equipment) == "Maintenance requires 2x Filter Kit"

    def test_service_equipment_unique_together(self):
        """Test unique constraint on service-equipment pair."""
        service = Service.objects.create(
            name="Repair",
            service_type=ServiceType.REPAIR,
            base_price=300000,
        )
        equipment = Equipment.objects.create(
            name="Wrench Set",
            code="TOOL-WS001",
        )
        ServiceEquipment.objects.create(
            service=service,
            equipment=equipment,
            quantity_required=1,
        )
        # Attempting to create duplicate should raise error
        from django.db import IntegrityError
        with pytest.raises(IntegrityError):
            ServiceEquipment.objects.create(
                service=service,
                equipment=equipment,
                quantity_required=2,
            )
