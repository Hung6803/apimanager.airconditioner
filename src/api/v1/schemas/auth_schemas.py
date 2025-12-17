"""
Authentication schemas for AC Management API.
"""
from ninja import Schema
from pydantic import field_validator
from typing import Optional
from uuid import UUID
import re


class PhoneSchema(Schema):
    """Schema for phone number input."""
    phone: str

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        """Validate Vietnamese phone number format."""
        # Remove spaces and dashes
        v = v.replace(" ", "").replace("-", "")
        # Accept formats: 0901234567, +84901234567, 84901234567
        if not re.match(r"^(\+84|84|0)[0-9]{9}$", v):
            raise ValueError("Invalid phone number format. Use 0xxxxxxxxx or +84xxxxxxxxx")
        return v


class OTPVerifySchema(Schema):
    """Schema for OTP verification."""
    phone: str
    code: str

    @field_validator("code")
    @classmethod
    def validate_code(cls, v: str) -> str:
        """Validate OTP code format."""
        if not re.match(r"^[0-9]{6}$", v):
            raise ValueError("OTP code must be 6 digits")
        return v


class LoginSchema(Schema):
    """Schema for staff/admin login."""
    username: str
    password: str


class TokenSchema(Schema):
    """Schema for JWT token response."""
    access: str
    refresh: str


class UserResponseSchema(Schema):
    """Schema for user data in responses."""
    id: UUID
    phone: Optional[str] = None
    username: str
    role: str
    is_phone_verified: bool

    class Config:
        from_attributes = True


class MessageSchema(Schema):
    """Schema for simple message responses."""
    message: str
    request_id: Optional[str] = None


class ErrorSchema(Schema):
    """Schema for error responses."""
    error: str
    detail: Optional[str] = None


class RefreshTokenSchema(Schema):
    """Schema for refresh token request."""
    refresh_token: str
