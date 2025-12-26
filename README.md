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
✨ **Phase 4: Integration Testing (Complete)**
- Backend: 116/116 tests passing (100%)
- Frontend: 117/117 tests passing (100%)
- Code coverage: 86% (exceeds 85% target)
- Zero critical bugs, zero regression issues
- Comprehensive manual QA checklist (10 test cases)
- Code review: APPROVED (Grade A)

✨ **Phase 3: API Documentation (Complete)**
- Complete API reference documentation (35 KB, 2031 lines)
- Quick reference guide for all 61 endpoints
- OpenAPI schema generation guide
- Updated system architecture with API details
- Enhanced code standards with API conventions
- Integration guide for developers

✨ **Phase 2: Frontend Integration Fixes (Complete)**
- Fixed 12 integration mismatches
- Updated TypeScript types
- Added refetch patterns
- Corrected HTTP methods (PUT → PATCH)

✨ **Phase 1: Backend Endpoints (Complete)**
- 5 new admin endpoints (dashboard stats, staff detail/update/delete)
- 1 new staff endpoint (stats)
- 8 new schemas for proper API contracts

### Documentation
- **Full API Reference:** `docs/api-reference.md`
- **Quick Reference:** `docs/api-quick-reference.md`
- **System Architecture:** `docs/system-architecture.md`
- **Integration Guide:** `docs/README.md`
- **Swagger UI:** http://localhost:8000/api/v1/docs
- **OpenAPI JSON:** http://localhost:8000/api/v1/openapi.json

## Testing

### Backend Tests
```bash
# Run all backend tests (116 tests)
.venv\Scripts\python.exe -m pytest src/

# Run with coverage (86% coverage achieved)
.venv\Scripts\python.exe -m pytest src/ --cov=src --cov-report=html

# Run specific test suites
.venv\Scripts\python.exe -m pytest src/tests/test_api/
.venv\Scripts\python.exe -m pytest src/tests/test_models/
.venv\Scripts\python.exe -m pytest src/tests/test_services/
```

### Frontend Tests
```bash
# Run all frontend tests (117 tests)
cd frontend && npm test

# Run with coverage
cd frontend && npm run test:coverage

# Run specific test files
cd frontend && npm test -- __tests__/lib/api/admin.test.ts
```

### Test Results (Phase 4)
- ✅ Backend: 116/116 tests passing (100%)
- ✅ Frontend: 117/117 tests passing (100%)
- ✅ Total: 233 tests, 0 failures
- ✅ Code coverage: 86%
- ✅ Manual QA: 10 comprehensive test cases

**Test Reports:**
- `plans/251222-1635-api-integration-fixes/reports/phase-04-test-report.md`
- `plans/251222-1635-api-integration-fixes/reports/manual-qa-checklist.md`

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
