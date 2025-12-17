"""
Customer API router for AC Management System.
"""
from ninja import Router
from ninja.pagination import paginate
from django.shortcuts import get_object_or_404
from apps.users.models import CustomerProfile
from apps.products.models import Product, Service, Warranty
from apps.orders.models import Order, OrderStatus
from ..schemas.customer_schemas import (
    CustomerProfileSchema,
    CustomerProfileUpdateSchema,
    ProductListSchema,
    ServiceListSchema,
    ServiceRequestSchema,
    OrderResponseSchema,
    OrderListSchema,
    WarrantyResponseSchema,
)
from ..schemas.auth_schemas import ErrorSchema, MessageSchema
from ..permissions import CustomerAuth
from services.order_service import OrderService

router = Router(tags=["customer"])


# === Profile ===
@router.get("/profile", response=CustomerProfileSchema, auth=CustomerAuth())
def get_profile(request):
    """Get customer profile."""
    profile, _ = CustomerProfile.objects.get_or_create(user=request.auth)
    return profile


@router.patch("/profile", response=CustomerProfileSchema, auth=CustomerAuth())
def update_profile(request, payload: CustomerProfileUpdateSchema):
    """Update customer profile."""
    profile, _ = CustomerProfile.objects.get_or_create(user=request.auth)
    for field, value in payload.dict(exclude_unset=True).items():
        setattr(profile, field, value)
    profile.save()
    return profile


# === Catalog (public) ===
@router.get("/products", response=list[ProductListSchema], auth=None)
@paginate
def list_products(request, category: str = None, brand: str = None):
    """List product catalog (public)."""
    qs = Product.objects.filter(is_active=True)
    if category:
        qs = qs.filter(category=category)
    if brand:
        qs = qs.filter(brand__icontains=brand)
    return qs


@router.get("/services", response=list[ServiceListSchema], auth=None)
@paginate
def list_services(request, service_type: str = None):
    """List service catalog (public)."""
    qs = Service.objects.filter(is_active=True)
    if service_type:
        qs = qs.filter(service_type=service_type)
    return qs


# === Orders ===
@router.post(
    "/orders",
    response={201: OrderResponseSchema, 400: ErrorSchema},
    auth=CustomerAuth(),
)
def create_order(request, payload: ServiceRequestSchema):
    """Create service request / product order."""
    try:
        order = OrderService.create_order(request.auth, payload)
        return 201, order
    except ValueError as e:
        return 400, {"error": str(e)}
    except (Product.DoesNotExist, Service.DoesNotExist) as e:
        return 400, {"error": "Product or service not found"}


@router.get("/orders", response=list[OrderListSchema], auth=CustomerAuth())
@paginate
def list_orders(request, status: str = None):
    """List customer's orders."""
    qs = Order.objects.filter(customer=request.auth, is_active=True)
    if status:
        qs = qs.filter(status=status)
    return qs


@router.get(
    "/orders/{order_id}",
    response={200: OrderResponseSchema, 404: ErrorSchema},
    auth=CustomerAuth(),
)
def get_order(request, order_id: str):
    """Get order details."""
    order = get_object_or_404(
        Order.objects.prefetch_related("items"),
        id=order_id,
        customer=request.auth,
    )
    return order


@router.post(
    "/orders/{order_id}/cancel",
    response={200: MessageSchema, 400: ErrorSchema},
    auth=CustomerAuth(),
)
def cancel_order(request, order_id: str):
    """Cancel a pending or confirmed order."""
    order = get_object_or_404(Order, id=order_id, customer=request.auth)
    if order.status not in [OrderStatus.PENDING, OrderStatus.CONFIRMED]:
        return 400, {"error": "Cannot cancel order in current status"}
    order.status = OrderStatus.CANCELLED
    order.save()
    return {"message": "Order cancelled successfully"}


# === Warranties ===
@router.get("/warranties", response=list[WarrantyResponseSchema], auth=CustomerAuth())
def list_warranties(request, active_only: bool = True):
    """List customer's warranties."""
    from django.utils import timezone

    qs = Warranty.objects.filter(customer=request.auth, is_active=True)
    if active_only:
        qs = qs.filter(expiry_date__gte=timezone.now().date())
    return qs
