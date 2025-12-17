"""
Django test settings.
"""
from .base import *

DEBUG = False

# Use SQLite for faster tests
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": ":memory:",
    }
}

# Faster password hashing for tests
PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]

# Use mock services in tests
USE_MOCK_OTP_SERVICE = True
USE_MOCK_SEPAY_SERVICE = True
SEPAY_API_KEY = "test-key"
SEPAY_WEBHOOK_SECRET = "test-secret"
ZALO_OTP_API_KEY = "test-key"
ZALO_OTP_API_SECRET = "test-secret"
