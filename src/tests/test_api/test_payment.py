"""
Tests for Payment API endpoints.
"""
import pytest
import json

from apps.payments.models import Payment, PaymentStatus, PaymentMethod


@pytest.mark.django_db
class TestCreatePayment:
    """Tests for POST /payments/create."""

    def test_create_payment_success(self, api_client, auth_headers_customer, sample_order):
        """Creating payment generates QR code."""
        response = api_client.post(
            "/api/v1/payments/create",
            data=json.dumps({"order_id": str(sample_order.id)}),
            content_type="application/json",
            **auth_headers_customer,
        )
        assert response.status_code == 201
        data = response.json()
        assert "qr_code_url" in data
        assert data["status"] == "pending"

    def test_create_payment_requires_auth(self, api_client, sample_order):
        """Payment creation requires authentication."""
        response = api_client.post(
            "/api/v1/payments/create",
            data=json.dumps({"order_id": str(sample_order.id)}),
            content_type="application/json",
        )
        assert response.status_code == 401

    def test_create_payment_already_paid(self, api_client, auth_headers_customer, sample_order):
        """Cannot create payment for paid order."""
        sample_order.payment_status = "paid"
        sample_order.save()

        response = api_client.post(
            "/api/v1/payments/create",
            data=json.dumps({"order_id": str(sample_order.id)}),
            content_type="application/json",
            **auth_headers_customer,
        )
        assert response.status_code == 400

    def test_create_payment_returns_existing(self, api_client, auth_headers_customer, sample_order):
        """Returns existing pending payment instead of creating new."""
        existing = Payment.objects.create(
            order=sample_order,
            amount=sample_order.total,
            method=PaymentMethod.VIETQR,
            status=PaymentStatus.PENDING,
            transaction_id="TXN-EXISTING",
        )

        response = api_client.post(
            "/api/v1/payments/create",
            data=json.dumps({"order_id": str(sample_order.id)}),
            content_type="application/json",
            **auth_headers_customer,
        )
        assert response.status_code == 201
        data = response.json()
        assert data["id"] == str(existing.id)


@pytest.mark.django_db
class TestPaymentStatus:
    """Tests for GET /payments/{id}/status."""

    def test_get_payment_status(self, api_client, auth_headers_customer, sample_order):
        """Can check payment status."""
        payment = Payment.objects.create(
            order=sample_order,
            amount=500000,
            method=PaymentMethod.VIETQR,
            transaction_id="TXN-STATUS",
        )

        response = api_client.get(
            f"/api/v1/payments/{payment.id}/status",
            **auth_headers_customer,
        )
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "pending"


@pytest.mark.django_db
class TestSepayWebhook:
    """Tests for POST /payments/webhook/sepay."""

    def test_valid_webhook_updates_payment(self, api_client, sample_order):
        """Valid webhook updates payment status."""
        payment = Payment.objects.create(
            order=sample_order,
            amount=500000,
            method=PaymentMethod.VIETQR,
            transaction_id="TXN-WEBHOOK",
        )

        payload = json.dumps({
            "transaction_id": "TXN-WEBHOOK",
            "amount": 500000,
            "status": "success",
            "reference": str(sample_order.id),
        })

        response = api_client.post(
            "/api/v1/payments/webhook/sepay",
            data=payload,
            content_type="application/json",
            HTTP_X_SEPAY_SIGNATURE="test-signature",
        )
        assert response.status_code == 200
        assert response.json()["status"] == "ok"

        payment.refresh_from_db()
        assert payment.status == PaymentStatus.SUCCESS

        sample_order.refresh_from_db()
        assert sample_order.payment_status == "paid"

    def test_invalid_signature_rejected(self, api_client):
        """Webhook with invalid signature is rejected."""
        response = api_client.post(
            "/api/v1/payments/webhook/sepay",
            data=json.dumps({"test": "data"}),
            content_type="application/json",
            HTTP_X_SEPAY_SIGNATURE="invalid-signature",
        )
        data = response.json()
        assert data["status"] == "error"
        assert "signature" in data["message"].lower()

    def test_idempotent_webhook(self, api_client, sample_order):
        """Duplicate webhook is handled idempotently."""
        payment = Payment.objects.create(
            order=sample_order,
            amount=500000,
            method=PaymentMethod.VIETQR,
            transaction_id="TXN-IDEMPOTENT",
            status=PaymentStatus.SUCCESS,
        )

        payload = json.dumps({
            "transaction_id": "TXN-IDEMPOTENT",
            "amount": 500000,
            "status": "success",
        })

        response = api_client.post(
            "/api/v1/payments/webhook/sepay",
            data=payload,
            content_type="application/json",
            HTTP_X_SEPAY_SIGNATURE="test-signature",
        )
        assert response.status_code == 200
        assert "already processed" in response.json()["message"].lower()

    def test_webhook_logs_all_calls(self, api_client):
        """All webhook calls are logged."""
        from apps.payments.models import SepayWebhookLog

        initial_count = SepayWebhookLog.objects.count()

        api_client.post(
            "/api/v1/payments/webhook/sepay",
            data=json.dumps({"test": "data"}),
            content_type="application/json",
            HTTP_X_SEPAY_SIGNATURE="test-signature",
        )

        assert SepayWebhookLog.objects.count() == initial_count + 1
