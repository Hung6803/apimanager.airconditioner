# AC Management System - Codebase Summary

## Directory Structure

```
apimanager.airconditioner/
├── src/                      # Source code
│   ├── config/               # Django configuration
│   │   ├── settings/         # Environment-specific settings
│   │   │   ├── base.py       # Common settings
│   │   │   ├── development.py
│   │   │   ├── production.py
│   │   │   └── testing.py
│   │   ├── urls.py           # Root URL configuration
│   │   ├── wsgi.py
│   │   └── asgi.py
│   ├── apps/                 # Django applications
│   │   ├── core/             # Base models, utilities
│   │   ├── users/            # User authentication
│   │   ├── products/         # Product catalog
│   │   ├── orders/           # Service orders
│   │   ├── scheduling/       # Jobs, leaves, swaps
│   │   ├── payments/         # Sepay integration
│   │   └── notifications/    # OTP, alerts
│   ├── api/v1/               # API layer
│   │   ├── router.py         # Main NinjaAPI instance
│   │   └── routers/          # Domain routers (future)
│   ├── services/             # Business logic layer
│   └── tests/                # Test suite
├── docs/                     # Documentation
├── plans/                    # Implementation plans
├── requirements.txt          # Production dependencies
├── requirements-dev.txt      # Development dependencies
├── pytest.ini                # Pytest configuration
├── pyproject.toml            # Project metadata
└── .env.example              # Environment template
```

## Key Components

### Base Models (src/apps/core/models.py)

- `TimeStampedModel` - UUID primary key, created_at, updated_at
- `SoftDeleteModel` - Extends TimeStamped with soft delete support
- `SoftDeleteManager` - QuerySet filtering deleted records

### User Models (src/apps/users/models.py)

**User Model**
- Custom User extending AbstractUser + TimeStampedModel
- Roles: CUSTOMER, STAFF, ADMIN
- Phone field for OTP authentication
- Phone verification status tracking
- Properties: is_customer, is_staff_member, is_admin_user

**CustomerProfile**
- OneToOne relation to User (cascade delete)
- default_address, district, city
- Notes field for special instructions
- Tracks customer location and preferences

**StaffProfile**
- OneToOne relation to User (cascade delete)
- employee_code (unique identifier)
- skills, certifications (JSON arrays: installation, repair, maintenance)
- is_available status flag
- max_daily_jobs limit (default: 4)
- hourly_rate (VND)

### Product Models (src/apps/products/models.py)

**Product**
- Extends SoftDeleteModel (soft delete support)
- Categories: AC_UNIT, PART, ACCESSORY
- name, brand, model_number
- price (VND, decimal), warranty_months
- stock_quantity (PositiveInt)
- Ordered by -created_at

**Service**
- Extends SoftDeleteModel
- Types: INSTALLATION, MAINTENANCE, REPAIR
- base_price (VND)
- estimated_duration_mins
- required_skills (JSON array for skill matching)
- Ordered by service_type, name

**Warranty**
- Extends SoftDeleteModel
- FK to User (customer), FK to Product (nullable), FK to Service (nullable)
- Constraint: must link to product OR service
- serial_number, purchase_date, expiry_date
- is_valid property (checks expiry_date >= today)
- Ordered by -expiry_date

### Equipment Models (src/apps/scheduling/models.py)

**Equipment**
- Extends SoftDeleteModel
- code (unique identifier)
- name, description
- quantity_available
- Ordered by name

**ServiceEquipment**
- Link table: Service → Equipment
- quantity_required for each service
- Unique constraint on (service, equipment) pair
- Enables equipment requirement tracking per service

### API Router (src/api/v1/router.py)

- NinjaAPI instance with OpenAPI docs
- Health check endpoint at `/health`
- Router placeholders for auth, customer, staff, admin, payments

## Configuration

### Environment Variables (.env.example)

- `SECRET_KEY` - Django secret
- `DEBUG` - Debug mode flag
- `DATABASE_URL` - PostgreSQL connection
- `ALLOWED_HOSTS` - Hostname whitelist
- `SEPAY_*` - Payment gateway credentials
- `ZALO_*` - OTP service credentials

### Django Settings

- Base settings in `config/settings/base.py`
- Environment overrides in development.py, production.py
- Testing config in testing.py (SQLite, no migrations)

## Testing

### Configuration (pytest.ini)

- Django settings: `config.settings.testing`
- Test discovery: `src/tests/`
- Coverage targets: apps, services

### Test Structure

```
src/tests/
├── conftest.py           # Shared fixtures
├── test_api/             # API endpoint tests
│   └── test_health.py    # Health check tests
├── test_models/          # Model tests
└── test_services/        # Service layer tests
```

### Fixtures (conftest.py)

- `api_client` - Django test client
- `user_factory` - User creation helper
- `auth_headers` - JWT authentication helper

## Dependencies

### Production (requirements.txt)

- django>=5.0 - Web framework
- django-ninja>=1.3 - REST API
- django-ninja-jwt>=5.3 - JWT auth
- psycopg[binary]>=3.1 - PostgreSQL adapter
- httpx>=0.27 - HTTP client (Sepay)
- pydantic-settings>=2.0 - Settings management

### Development (requirements-dev.txt)

- pytest, pytest-django, pytest-cov - Testing
- black, isort, flake8 - Code formatting
- mypy, django-stubs - Type checking
- pre-commit - Git hooks

## Current Status

- **Phase 1 Complete**: Project structure, settings, base models
- **Phase 2 Complete** (12/17/2025): Core domain models
  - User profiles (Customer, Staff) with roles & skills
  - Product catalog with categories & pricing
  - Service definitions with skill requirements
  - Warranty tracking with expiry validation
  - Equipment management with service linking
- **Migrations**: Phase 2 migration files created for all models
- **Next**: Auth system (OTP, JWT, role-based access)
