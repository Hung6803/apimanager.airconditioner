# AC Management System Backend

Django Ninja API for air conditioning service management.

## Features

- **Customer Portal**: Service requests, payments, history
- **Staff Management**: Job assignments, leave, swaps
- **Admin Dashboard**: Scheduling, finances, reports
- **Payment Integration**: Sepay VietQR payments
- **OTP Authentication**: Phone-based auth for customers

## Tech Stack

- Python 3.12+
- Django 5.x
- Django Ninja (REST API)
- PostgreSQL
- JWT Authentication

## Quick Start

```bash
# Create virtual environment
python -m venv .venv

# Activate (Windows)
.venv\Scripts\activate

# Activate (Linux/Mac)
source .venv/bin/activate

# Install dependencies
pip install -r requirements-dev.txt

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Run migrations
cd src
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run server
python manage.py runserver
```

## API Documentation

**Framework:** Django Ninja
**Base URL:** `/api/v1`
**Total Endpoints:** 61
**Authentication:** JWT (ninja-jwt)

### Endpoint Distribution
- 🔐 Authentication: 5 endpoints
- 👔 Admin: 29 endpoints
- 🛠️ Staff: 15 endpoints
- 👤 Customer: 9 endpoints
- 💰 Payment: 3 endpoints

### Recent Changes (2025-12-23)
✨ **Phase 3: API Documentation (Complete)**
- Complete API reference documentation (35 KB, 2031 lines)
- Quick reference guide for all 61 endpoints
- OpenAPI schema generation guide
- Updated system architecture with API details
- Enhanced code standards with API conventions
- Integration guide for developers

✨ **Frontend Phase 3-4 (Complete)**
- Admin dashboard (stats, staff, orders, finance)
- Customer portal (orders, products, services, warranties)
- Testing & polish completed
- Full integration with backend APIs

✨ **Phase 2: Frontend Integration Fixes (Completed)**
- Fixed 12 integration mismatches
- Updated TypeScript types
- Added refetch patterns
- Corrected HTTP methods (PUT → PATCH)

### Documentation
- **Full API Reference:** `docs/api-reference.md`
- **Quick Reference:** `docs/api-quick-reference.md`
- **System Architecture:** `docs/system-architecture.md`
- **Integration Guide:** `docs/README.md`
- **Swagger UI:** http://localhost:8000/api/v1/docs
- **OpenAPI JSON:** http://localhost:8000/api/v1/openapi.json

## Testing

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=apps --cov=services --cov-report=html

# Run specific tests
pytest src/tests/test_api/
```

## Project Structure

```
src/
├── config/              # Django settings
│   └── settings/        # Environment configs
├── apps/                # Django apps
│   ├── core/            # Base models
│   ├── users/           # Authentication
│   ├── products/        # Catalog
│   ├── orders/          # Orders
│   ├── scheduling/      # Jobs, leaves
│   ├── payments/        # Sepay integration
│   └── notifications/   # OTP
├── api/v1/              # API routers
├── services/            # Business logic
└── tests/               # Test suite
```

## Environment Variables

See `.env.example` for all configuration options.

## License

MIT
