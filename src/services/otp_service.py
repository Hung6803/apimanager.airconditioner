"""
OTP Service Interface for AC Management System.
Abstract interface with Mock and Zalo implementations.
"""
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Optional
import secrets
import string


@dataclass
class OTPResult:
    """Result of OTP operation."""
    success: bool
    message: str
    request_id: Optional[str] = None


class OTPService(ABC):
    """Abstract OTP service interface - implement for Zalo, Twilio, etc."""

    @abstractmethod
    async def send_otp(self, phone: str) -> OTPResult:
        """Send OTP to phone number."""
        pass

    @abstractmethod
    async def verify_otp(
        self, phone: str, code: str, request_id: Optional[str] = None
    ) -> OTPResult:
        """Verify OTP code."""
        pass

    @staticmethod
    def generate_code(length: int = 6) -> str:
        """Generate random numeric OTP code."""
        return "".join(secrets.choice(string.digits) for _ in range(length))


class MockOTPService(OTPService):
    """Mock implementation for development/testing."""

    MOCK_CODE = "123456"

    async def send_otp(self, phone: str) -> OTPResult:
        """Always succeeds with mock request ID."""
        return OTPResult(
            success=True,
            message="OTP sent (mock)",
            request_id=f"mock-{secrets.token_hex(8)}",
        )

    async def verify_otp(
        self, phone: str, code: str, request_id: Optional[str] = None
    ) -> OTPResult:
        """Verify against fixed mock code."""
        if code == self.MOCK_CODE:
            return OTPResult(success=True, message="Verified")
        return OTPResult(success=False, message="Invalid OTP code")


class ZaloOTPService(OTPService):
    """
    Zalo API implementation.
    Stub - complete when API credentials available.

    Zalo OTP API docs: https://developers.zalo.me/docs/api/zalo-notification-service
    """

    def __init__(self, api_key: str, api_secret: str):
        self.api_key = api_key
        self.api_secret = api_secret
        self.base_url = "https://business.openapi.zalo.me"

    async def send_otp(self, phone: str) -> OTPResult:
        """Send OTP via Zalo API."""
        # TODO: Implement when Zalo API credentials available
        # Example implementation:
        # import httpx
        # async with httpx.AsyncClient() as client:
        #     response = await client.post(
        #         f"{self.base_url}/message/otp",
        #         headers={"access_token": self.api_key},
        #         json={"phone": phone, "otp": self.generate_code()}
        #     )
        #     data = response.json()
        #     if data.get("error") == 0:
        #         return OTPResult(success=True, message="OTP sent", request_id=data.get("msg_id"))
        #     return OTPResult(success=False, message=data.get("message", "Failed"))
        return OTPResult(success=False, message="Zalo OTP not implemented")

    async def verify_otp(
        self, phone: str, code: str, request_id: Optional[str] = None
    ) -> OTPResult:
        """Verify OTP via Zalo API."""
        # TODO: Implement when Zalo API credentials available
        # Note: Zalo may not have server-side verification -
        # verification might need to be done locally against stored code
        return OTPResult(success=False, message="Zalo OTP verification not implemented")
