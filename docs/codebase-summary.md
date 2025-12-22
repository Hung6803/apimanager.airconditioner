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

## Frontend Architecture

### Tech Stack
- **Framework**: Next.js 14+ (App Router)
- **Styling**: Tailwind CSS 4 with shadcn/ui components
- **State Management**: Zustand for global state, React Context for auth
- **Data Fetching**: TanStack Query (React Query) v5
- **Forms**: React Hook Form with Zod validation
- **HTTP Client**: Axios with JWT token refresh interceptor
- **Testing**: Vitest with React Testing Library
- **Internationalization**: next-intl for multi-language support

### Directory Structure (frontend/src/)
```
frontend/src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth layout group
│   │   ├── login/         # Staff/Admin login
│   │   └── customer-login/  # Customer OTP login
│   ├── customer/          # Customer portal routes
│   ├── staff/             # Staff management routes
│   ├── admin/             # Admin dashboard routes
│   └── layout.tsx         # Root layout
├── components/             # React components (22 components)
│   ├── ui/                # shadcn/ui base components (18 installed)
│   └── [feature]/         # Feature-specific components
├── lib/
│   ├── api/
│   │   ├── client.ts      # Axios instance with interceptors
│   │   └── auth.ts        # Auth API calls
│   ├── auth/
│   │   ├── context.tsx    # Auth context provider
│   │   └── storage.ts     # Token & user persistence
│   └── utils.ts           # Utility functions
├── types/                 # TypeScript type definitions
├── messages/              # i18n translation files
└── __tests__/            # Test files (Vitest)
```

### Key Features

**Authentication System**
- JWT tokens (access + refresh) stored in localStorage
- Automatic token refresh on 401 responses
- Auth context provider with useAuth hook
- Role-based redirects (customer/staff/admin)
- OTP verification for customers
- Password-based login for staff/admin

**API Client**
- Axios instance at `src/lib/api/client.ts`
- Request interceptor adds Bearer token
- Response interceptor handles token refresh
- 30s timeout, base URL configurable via env var
- Error handling with fallback messages

**Component Library**
- 18 shadcn/ui components installed
- Base components in `components/ui/`
- Feature components in feature directories
- Accessibility-first design approach

**Form Handling**
- React Hook Form for form state
- Zod schemas for validation
- @hookform/resolvers for schema integration

**Data Management**
- TanStack Query for server state
- Zustand for lightweight global state
- Next-intl for translations

### Testing Setup
- Vitest as test runner
- @vitest/ui for test UI
- @vitest/coverage-v8 for coverage reports
- React Testing Library for component tests
- jsdom environment for DOM simulation

## Frontend Phase 2: Frontend Integration Fixes (Completed 12/22/2025)

### TypeScript Interfaces Aligned
Added/updated interfaces to match backend schemas:
- `AdminDashboardStats`: jobs_pending, jobs_today, orders_pending, orders_this_week, staff_available, staff_total, leave_requests_pending
- `StaffStats`: jobs_today, jobs_this_week, jobs_pending, jobs_in_progress, jobs_completed_month, earnings_month
- `AdminJob`, `AdminLeaveRequest`, `AdminStaff`, `FinancialSummary`, `FinanceOrder` types

### API Client Fixes
1. **HTTP Method Corrections**
   - Admin job updates: Changed PUT → PATCH method
   - Aligns with RESTful conventions for partial updates

2. **Payload Structure Fixes**
   - Leave review: `{action, note}` → `{status, review_notes}`
   - Correctly maps action to status enum (approve→approved, reject→rejected)

3. **Parameter Conversion Patterns**
   - Finance endpoints: `{start_date, end_date}` → `{year, month}`
   - Helper function: `getYearMonth()` converts date to numeric year/month
   - Applied to: getFinancialSummary, getFinanceOrders

4. **Refetch Patterns After Mutations**
   - Staff job actions (acceptJob, startJob, completeJob): Fetch updated job after action
   - Customer order cancel: Fetch updated order after cancellation
   - Ensures UI reflects latest state when backend returns {message} only

5. **Transfer Requests Clarification**
   - Transfer requests handled via job swap mechanism (not separate endpoint)
   - Admin workflow: View swap requests, reassign jobs directly
   - Backend uses SwapRequest model in scheduling app

## Documentation Phase 3: API Documentation (COMPLETE 12/23/2025)

### New Documentation Files
1. **api-reference.md** (35 KB, 2031 lines)
   - Comprehensive documentation for all 61 endpoints
   - Detailed request/response examples with JSON
   - Field descriptions and validation rules
   - Error handling scenarios
   - Rate limiting and pagination details

2. **api-quick-reference.md** (7 KB, 296 lines)
   - One-page endpoint lookup table
   - HTTP method, path, purpose for all 61 endpoints
   - Common request/response patterns
   - Quick reference during development

3. **README.md** (docs/)
   - Documentation index and navigation guide
   - API endpoint summary by router
   - Authentication flow explanation
   - Common patterns and troubleshooting
   - Integration checklist for developers

4. **OPENAPI-GENERATION.md**
   - Guide for OpenAPI schema generation
   - Swagger UI documentation

### Updated Documentation Files
- **system-architecture.md**: Added API structure details and router organization
- **code-standards.md**: Added API design guidelines and conventions

## Current Status

- **Phase 1 Complete**: Project structure, settings, base models
- **Backend Phase 2 Complete** (12/17/2025): Core domain models
  - User profiles (Customer, Staff) with roles & skills
  - Product catalog with categories & pricing
  - Service definitions with skill requirements
  - Warranty tracking with expiry validation
  - Equipment management with service linking
- **Backend Phase 3 Complete** (12/23/2025): API Documentation
  - 61 endpoints fully documented
  - Quick reference & full reference guides created
  - OpenAPI generation documented
  - Integration guide provided
- **Frontend Phase 1 Complete** (12/18/2025): Frontend setup
  - Next.js 14+ with App Router structure
  - Auth system (JWT + OTP, context provider)
  - API client with token refresh
  - shadcn/ui component library (18 components)
  - Routing structure for customer/staff/admin
  - Testing infrastructure (Vitest, 22 tests)
- **Frontend Phase 2 Complete** (12/22/2025): Frontend integration fixes
  - 10 integration fixes applied (6 high, 4 medium priority)
  - TypeScript types aligned with backend schemas
  - API client methods match backend contract
  - Refetch patterns established for optimistic updates
  - Finance parameter conversion implemented
- **Frontend Phase 3 Complete** (12/22/2025): Admin Dashboard & Customer Portal
  - Admin dashboard with stats, staff management, orders, finance
  - Customer portal with order management, products, services
  - Phase 4 testing & polish completed
- **Migrations**: Phase 2 migration files created for all models
- **Next**: Backend Phase 4 (Auth System Implementation)
