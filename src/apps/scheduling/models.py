"""
Scheduling models for AC Management System.
Equipment and service-equipment relationships.
"""
from django.db import models
from apps.core.models import SoftDeleteModel, TimeStampedModel


class Equipment(SoftDeleteModel):
    """Tools and equipment required for services."""

    name = models.CharField(max_length=200)
    code = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True)
    quantity_available = models.PositiveIntegerField(default=1)

    class Meta:
        db_table = "equipment"
        verbose_name = "Equipment"
        verbose_name_plural = "Equipment"
        ordering = ["name"]

    def __str__(self):
        return f"{self.code} - {self.name}"


class ServiceEquipment(TimeStampedModel):
    """Links services to required equipment with quantity."""

    service = models.ForeignKey(
        "products.Service",
        on_delete=models.CASCADE,
        related_name="equipment_requirements",
    )
    equipment = models.ForeignKey(
        Equipment,
        on_delete=models.CASCADE,
        related_name="service_requirements",
    )
    quantity_required = models.PositiveIntegerField(default=1)

    class Meta:
        db_table = "service_equipment"
        verbose_name = "Service Equipment"
        verbose_name_plural = "Service Equipment"
        unique_together = ["service", "equipment"]

    def __str__(self):
        return f"{self.service.name} requires {self.quantity_required}x {self.equipment.name}"
