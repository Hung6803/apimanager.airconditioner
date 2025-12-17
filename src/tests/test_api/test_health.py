"""
Tests for API health check endpoint.
"""
import pytest


@pytest.mark.django_db
class TestHealthEndpoint:
    """Test health check endpoint."""

    def test_health_check_returns_200(self, api_client):
        """Health check should return 200 status."""
        response = api_client.get("/api/v1/health")
        assert response.status_code == 200

    def test_health_check_returns_status(self, api_client):
        """Health check should return healthy status."""
        response = api_client.get("/api/v1/health")
        data = response.json()
        assert data["status"] == "healthy"
        assert data["version"] == "1.0.0"
