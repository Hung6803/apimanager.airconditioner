#!/usr/bin/env python
"""Update user role to ADMIN."""
import os
import sys

# Add src to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')

import django
django.setup()

from apps.users.models import User, UserRole

username = sys.argv[1] if len(sys.argv) > 1 else 'hung6803'

try:
    user = User.objects.get(username=username)
    print(f"User: {user.username}")
    print(f"Current role: {user.role}")
    user.role = UserRole.ADMIN
    user.is_staff = True
    user.is_superuser = True
    user.save()
    print(f"Updated role to: {user.role}")
    print(f"is_staff: {user.is_staff}, is_superuser: {user.is_superuser}")
except User.DoesNotExist:
    print(f"User '{username}' not found")
    sys.exit(1)
