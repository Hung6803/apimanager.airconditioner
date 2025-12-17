"""
Main API router for AC Management System v1.
"""
from ninja import NinjaAPI
from ninja_jwt.controller import NinjaJWTDefaultController
from ninja_jwt.authentication import JWTAuth

api = NinjaAPI(
    title="AC Management API",
    version="1.0.0",
    description="""
    Backend API for Air Conditioning Service Management.

    ## Authentication
    - Customers: Phone OTP via `/auth/otp/send` and `/auth/otp/verify`
    - Staff/Admin: Username/password via `/auth/login`

    ## User Roles
    - **Customer**: Service requests, payments, history
    - **Staff**: Job management, leave, swaps
    - **Admin**: Scheduling, assignments, finances
    """,
    docs_url="/docs",
    openapi_url="/openapi.json",
)

# Add JWT controller for token operations
# Note: JWT token endpoints are available via the NinjaJWTDefaultController
# Routes: /token/obtain and /token/refresh

# Health check endpoint (no auth required)
@api.get("/health", tags=["system"], auth=None)
def health_check(request):
    """Health check endpoint."""
    return {"status": "healthy", "version": "1.0.0"}


# Routers will be added in subsequent phases:
# from api.v1.routers.auth_router import router as auth_router
# from api.v1.routers.customer_router import router as customer_router
# from api.v1.routers.staff_router import router as staff_router
# from api.v1.routers.admin_router import router as admin_router
# from api.v1.routers.payment_router import router as payment_router

# api.add_router("/auth/", auth_router, tags=["auth"])
# api.add_router("/customer/", customer_router, tags=["customer"])
# api.add_router("/staff/", staff_router, tags=["staff"])
# api.add_router("/admin/", admin_router, tags=["admin"])
# api.add_router("/payments/", payment_router, tags=["payments"])
