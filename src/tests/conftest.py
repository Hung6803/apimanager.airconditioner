"""
Pytest fixtures for AC Management System tests.
"""
import pytest
from django.test import Client


@pytest.fixture
def api_client():
    """Return Django test client."""
    return Client()


@pytest.fixture
def db_access(db):
    """Enable database access for tests."""
    pass
