"""
Role-based permission classes for AC Management API.
"""
from ninja_jwt.authentication import JWTAuth
from apps.users.models import UserRole


class CustomerAuth(JWTAuth):
    """
    Authentication for customer-only endpoints.

    Only allows users with CUSTOMER role.
    """

    def authenticate(self, request, token):
        """Authenticate and verify customer role."""
        user = super().authenticate(request, token)
        if user and user.role == UserRole.CUSTOMER:
            return user
        return None


class StaffAuth(JWTAuth):
    """
    Authentication for staff endpoints.

    Allows users with STAFF or ADMIN role.
    """

    def authenticate(self, request, token):
        """Authenticate and verify staff/admin role."""
        user = super().authenticate(request, token)
        if user and user.role in [UserRole.STAFF, UserRole.ADMIN]:
            return user
        return None


class AdminAuth(JWTAuth):
    """
    Authentication for admin-only endpoints.

    Only allows users with ADMIN role.
    """

    def authenticate(self, request, token):
        """Authenticate and verify admin role."""
        user = super().authenticate(request, token)
        if user and user.role == UserRole.ADMIN:
            return user
        return None


class AnyAuth(JWTAuth):
    """
    Authentication for any authenticated user.

    Allows all roles: CUSTOMER, STAFF, ADMIN.
    """

    def authenticate(self, request, token):
        """Authenticate any valid user."""
        return super().authenticate(request, token)
