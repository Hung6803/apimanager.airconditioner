"""
Sepay VietQR integration service.
"""
import hashlib
import hmac
import uuid
from dataclasses import dataclass
from typing import Optional

import httpx
from django.conf import settings


@dataclass
class QRCodeResult:
    """Result from QR code generation."""

    success: bool
    qr_code_url: Optional[str] = None
    qr_content: Optional[str] = None
    transaction_id: Optional[str] = None
    error: Optional[str] = None


@dataclass
class WebhookValidation:
    """Result from webhook payload validation."""

    is_valid: bool
    transaction_id: Optional[str] = None
    amount: Optional[int] = None
    status: Optional[str] = None
    reference: Optional[str] = None
    error: Optional[str] = None


class SepayService:
    """Sepay VietQR integration service."""

    BASE_URL = "https://api.sepay.vn"

    def __init__(self):
        self.api_key = settings.SEPAY_API_KEY
        self.webhook_secret = settings.SEPAY_WEBHOOK_SECRET
        self.bank_account = settings.SEPAY_BANK_ACCOUNT
        self.bank_code = settings.SEPAY_BANK_CODE

    def generate_qr_code(
        self,
        order_id: str,
        amount: int,
        description: str,
    ) -> QRCodeResult:
        """
        Generate VietQR code for payment.
        Sepay generates QR with embedded transaction reference.
        """
        try:
            with httpx.Client() as client:
                response = client.post(
                    f"{self.BASE_URL}/v1/qr/create",
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "bank_account": self.bank_account,
                        "bank_code": self.bank_code,
                        "amount": amount,
                        "description": description,
                        "reference": order_id,
                        "template": "compact",
                    },
                    timeout=30.0,
                )

                if response.status_code == 200:
                    data = response.json()
                    return QRCodeResult(
                        success=True,
                        qr_code_url=data.get("qr_url"),
                        qr_content=data.get("qr_content"),
                        transaction_id=data.get("transaction_id"),
                    )
                else:
                    return QRCodeResult(
                        success=False,
                        error=f"API error: {response.status_code}",
                    )
        except httpx.RequestError as e:
            return QRCodeResult(success=False, error=str(e))

    def verify_webhook_signature(
        self,
        payload: bytes,
        signature: str,
    ) -> bool:
        """
        Verify webhook signature using HMAC-SHA256.
        Sepay signs: HMAC-SHA256(payload, webhook_secret)
        """
        expected = hmac.new(
            self.webhook_secret.encode(),
            payload,
            hashlib.sha256,
        ).hexdigest()

        return hmac.compare_digest(expected, signature)

    def parse_webhook_payload(self, payload: dict) -> WebhookValidation:
        """Parse and validate webhook payload structure."""
        try:
            return WebhookValidation(
                is_valid=True,
                transaction_id=payload.get("transaction_id"),
                amount=payload.get("amount"),
                status=payload.get("status"),
                reference=payload.get("reference"),
            )
        except Exception as e:
            return WebhookValidation(is_valid=False, error=str(e))


class MockSepayService(SepayService):
    """Mock implementation for development/testing."""

    def generate_qr_code(
        self,
        order_id: str,
        amount: int,
        description: str,
    ) -> QRCodeResult:
        """Return mock QR data."""
        txn_id = f"TXN-{uuid.uuid4().hex[:8].upper()}"
        return QRCodeResult(
            success=True,
            qr_code_url=f"https://img.vietqr.io/image/mock-{txn_id}.png",
            qr_content=f"00020101021238570010A000000727{amount}{order_id}",
            transaction_id=txn_id,
        )

    def verify_webhook_signature(self, payload: bytes, signature: str) -> bool:
        """In dev, accept 'test-signature'."""
        if signature == "test-signature":
            return True
        return super().verify_webhook_signature(payload, signature)


def get_sepay_service() -> SepayService:
    """Factory function to get appropriate service instance."""
    if settings.DEBUG or getattr(settings, "USE_MOCK_SEPAY_SERVICE", False):
        return MockSepayService()
    return SepayService()
