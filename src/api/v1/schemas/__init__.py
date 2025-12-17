# API Schemas
from .auth_schemas import (
    PhoneSchema,
    OTPVerifySchema,
    LoginSchema,
    TokenSchema,
    UserResponseSchema,
    MessageSchema,
    ErrorSchema,
    RefreshTokenSchema,
)
from .customer_schemas import (
    AddressSchema,
    OrderItemCreateSchema,
    ServiceRequestSchema,
    OrderItemResponseSchema,
    OrderResponseSchema,
    OrderListSchema,
    ProductListSchema,
    ServiceListSchema,
    WarrantyResponseSchema,
    CustomerProfileSchema,
    CustomerProfileUpdateSchema,
)

__all__ = [
    # Auth
    "PhoneSchema",
    "OTPVerifySchema",
    "LoginSchema",
    "TokenSchema",
    "UserResponseSchema",
    "MessageSchema",
    "ErrorSchema",
    "RefreshTokenSchema",
    # Customer
    "AddressSchema",
    "OrderItemCreateSchema",
    "ServiceRequestSchema",
    "OrderItemResponseSchema",
    "OrderResponseSchema",
    "OrderListSchema",
    "ProductListSchema",
    "ServiceListSchema",
    "WarrantyResponseSchema",
    "CustomerProfileSchema",
    "CustomerProfileUpdateSchema",
]
