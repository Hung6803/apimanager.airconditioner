# API Routers
from .auth_router import router as auth_router
from .customer_router import router as customer_router
from .staff_router import router as staff_router
from .admin_router import router as admin_router
from .payment_router import router as payment_router

__all__ = ["auth_router", "customer_router", "staff_router", "admin_router", "payment_router"]
