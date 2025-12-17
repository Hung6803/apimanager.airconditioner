"""
Order service for AC Management System.
"""
from django.db import transaction
from apps.orders.models import Order, OrderItem
from apps.products.models import Product, Service
import uuid


class OrderService:
    """Service for order creation and management."""

    @staticmethod
    @transaction.atomic
    def create_order(customer, payload) -> Order:
        """
        Create a new order from service request payload.

        Args:
            customer: User making the order
            payload: ServiceRequestSchema with items and address

        Returns:
            Created Order instance

        Raises:
            ValueError: If item has no product_id or service_id
            Product.DoesNotExist: If product not found
            Service.DoesNotExist: If service not found
        """
        # Generate unique order number
        order_number = f"ORD-{uuid.uuid4().hex[:8].upper()}"

        order = Order.objects.create(
            customer=customer,
            order_number=order_number,
            address=payload.address.address,
            district=payload.address.district,
            city=payload.address.city,
            contact_phone=payload.address.contact_phone,
            preferred_date=payload.preferred_date,
            preferred_time_slot=payload.preferred_time_slot or "",
            notes=payload.notes,
        )

        subtotal = 0
        for item in payload.items:
            product = None
            service = None
            unit_price = 0

            if item.product_id:
                product = Product.objects.get(id=item.product_id, is_active=True)
                unit_price = product.price
            elif item.service_id:
                service = Service.objects.get(id=item.service_id, is_active=True)
                unit_price = service.base_price
            else:
                raise ValueError("Each item must have product_id or service_id")

            total_price = unit_price * item.quantity
            OrderItem.objects.create(
                order=order,
                product=product,
                service=service,
                quantity=item.quantity,
                unit_price=unit_price,
                total_price=total_price,
                notes=item.notes,
            )
            subtotal += total_price

        order.subtotal = subtotal
        order.total = subtotal  # Discount logic can be added later
        order.save()
        return order
