# AC Management System - System Architecture

## Overview

Full-stack application for air conditioning service management with customer portal, staff management, and admin dashboard. Follows clean architecture with clear separation of concerns.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          Frontend (Next.js 14+)                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Web App (React 19, TypeScript)                           │  │
│  │ - Customer Portal (/customer)                            │  │
│  │ - Staff Dashboard (/staff)                               │  │
│  │ - Admin Console (/admin)                                 │  │
│  │ - Auth Pages (/login, /customer-login)                   │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Client Libraries                                         │  │
│  │ - React Hook Form + Zod validation                       │  │
│  │ - TanStack Query (React Query) v5                        │  │
│  │ - Zustand state management                               │  │
│  │ - shadcn/ui component library (18 components)            │  │
│  │ - Tailwind CSS 4 styling                                 │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Auth Infrastructure                                      │  │
│  │ - JWT token storage (access + refresh)                   │  │
│  │ - Auth context provider                                  │  │
│  │ - Automatic token refresh on 401                         │  │
│  │ - Role-based routing                                     │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                    HTTP/REST (Axios)
                              │
┌─────────────────────────────────────────────────────────────────┐
│                   Backend API (Django Ninja)                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ API Layer (/api/v1/)                                     │  │
│  │ - Health endpoint                                        │  │
│  │ - Auth routers (OTP, JWT refresh)                        │  │
│  │ - Customer routers                                       │  │
│  │ - Staff routers                                          │  │
│  │ - Admin routers                                          │  │
│  │ - Payment webhooks                                       │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Services Layer (Business Logic)                          │  │
│  │ - OTP service (Zalo API)                                 │  │
│  │ - Auth service (JWT token generation)                    │  │
│  │ - Scheduling service (job assignment)                    │  │
│  │ - Payment service (Sepay integration)                    │  │
│  │ - Notification service (alerts, emails)                  │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Django Models Layer                                      │  │
│  │ ├── Core models (TimeStamped, SoftDelete)               │  │
│  │ ├── User models (User, CustomerProfile, StaffProfile)   │  │
│  │ ├── Product models (Product, Service, Warranty)         │  │
│  │ ├── Scheduling models (Equipment, ServiceEquipment)     │  │
│  │ └── Payment models (Order, Transaction, Refund)         │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                      PostgreSQL Protocol
                              │
┌─────────────────────────────────────────────────────────────────┐
│                      Data Layer                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ PostgreSQL Database                                      │  │
│  │ - Users & authentication data                            │  │
│  │ - Customer profiles & preferences                        │  │
│  │ - Staff profiles & skills                                │  │
│  │ - Products, services, warranties                         │  │
│  │ - Jobs, schedules, leave requests                        │  │
│  │ - Payments & transactions                                │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    External Integrations                        │
│  ├── Zalo API (OTP delivery)                                    │
│  ├── Sepay (VietQR payments)                                    │
│  └── Email service (notifications)                              │
└─────────────────────────────────────────────────────────────────┘
```

## Frontend Architecture

### Layered Structure

**Presentation Layer** (`src/app/` & `src/components/`)
- Page components with App Router
- Feature-specific components
- UI library components (shadcn/ui)
- Responsive layouts and styling

**State Management Layer** (`src/lib/`)
- React Context for auth state
- Zustand for global UI state
- TanStack Query for server state caching
- Local storage for persistence

**API Integration Layer** (`src/lib/api/`)
- Axios client with interceptors
- Automatic token refresh mechanism
- Structured API call methods
- Error handling and logging

**Type Definition Layer** (`src/types/`)
- TypeScript interfaces for all data models
- Request/response schemas
- Auth types

### Request Flow

```
User Action
    ↓
React Component
    ↓
useAuth hook / API call (via TanStack Query)
    ↓
Axios client (with auth interceptor)
    ↓
Django API
    ↓
Response processing
    ↓
State update (Context/Zustand)
    ↓
UI re-render
```

### Authentication Flow

```
1. Customer OTP Login
   ├── User enters phone
   ├── POST /auth/otp/send → Zalo API
   ├── User enters OTP code
   ├── POST /auth/otp/verify → Backend validates
   └── Response: {access_token, refresh_token}

2. Staff/Admin Password Login
   ├── POST /auth/login {username, password}
   ├── Backend validates credentials
   └── Response: {access_token, refresh_token}

3. Token Storage & Refresh
   ├── Tokens stored in localStorage
   ├── Access token sent in Authorization header
   ├── On 401 response: automatically refresh via refresh_token
   ├── New tokens stored
   ├── Original request retried
   └── On refresh failure: redirect to login

4. Context Updates
   ├── Auth context maintains current user
   ├── useAuth hook provides auth state
   ├── Role-based routing enforced
   └── Protected pages check isAuthenticated
```

## Backend Architecture

### API Structure

Base URL: `/api/v1/`
**Total Endpoints:** 61 across 5 routers
**Last Updated:** 2025-12-22 (Phase 3: API Integration Fixes)

**Health Check**
- `GET /health` - System status

**Auth Endpoints (5)**
- `POST /auth/otp/send` - Send OTP to phone
- `POST /auth/otp/verify` - Verify OTP code
- `POST /auth/login` - Staff/Admin login
- `POST /auth/refresh` - Refresh access token
- `GET /auth/me` - Current user info

**Admin Endpoints (29)**

*Dashboard (1):*
- `GET /admin/dashboard/stats` ✨ NEW - Dashboard statistics

*Scheduling (8):*
- `GET /admin/scheduling/suggestions` - Staff suggestions
- `GET /admin/jobs` - List jobs
- `POST /admin/jobs` - Create job
- `POST /admin/jobs/{id}/assign` - Assign job to staff
- `GET /admin/jobs/{id}/suggestions` - Get staff suggestions for job
- `PATCH /admin/jobs/{id}` - Update job
- `GET /admin/orders/manage` - Manage orders
- `POST /admin/scheduling/auto-assign` - Auto-assign jobs

*Staff Management (5):*
- `GET /admin/staff` - List staff
- `GET /admin/staff/{id}` ✨ NEW - Get staff detail
- `POST /admin/staff` - Create staff
- `PUT /admin/staff/{id}` ✨ NEW - Update staff
- `DELETE /admin/staff/{id}` ✨ NEW - Delete staff

*Leave Management (2):*
- `GET /admin/leave-requests` - List leave requests
- `POST /admin/leave-requests/{id}/review` - Review leave request

*Financial (2):*
- `GET /admin/finance/summary` - Financial summary
- `GET /admin/finance/orders` - Finance orders

*Services (5):*
- `GET /admin/services` - List services
- `POST /admin/services` - Create service
- `GET /admin/services/{id}` - Get service detail
- `PATCH /admin/services/{id}` - Update service
- `DELETE /admin/services/{id}` - Delete service

*Skills (5):*
- `GET /admin/skills` - List skills
- `POST /admin/skills` - Create skill
- `GET /admin/skills/{id}` - Get skill detail
- `PATCH /admin/skills/{id}` - Update skill
- `DELETE /admin/skills/{id}` - Delete skill

**Staff Endpoints (15)**

*Profile & Stats (2):*
- `GET /staff/profile` - Get profile
- `GET /staff/stats` ✨ NEW - Get statistics

*Jobs (6):*
- `GET /staff/jobs` - List jobs
- `GET /staff/jobs/{id}` - Get job detail
- `POST /staff/jobs/{id}/accept` - Accept job
- `POST /staff/jobs/{id}/start` - Start job
- `POST /staff/jobs/{id}/complete` - Complete job
- `POST /staff/jobs/{id}/transfer` - Transfer job

*Leave Requests (3):*
- `GET /staff/leave-requests` - List leave requests
- `POST /staff/leave-requests` - Create leave request
- `DELETE /staff/leave-requests/{id}` - Delete leave request

*Swap Requests (3):*
- `GET /staff/swap-requests/received` - Received swap requests
- `GET /staff/swap-requests/sent` - Sent swap requests
- `POST /staff/swap-requests/{id}/accept` - Accept swap request
- `POST /staff/swap-requests/{id}/reject` - Reject swap request

*Salary (1):*
- `GET /staff/salary/{year}/{month}` - Get salary report

**Customer Endpoints (9)**
- `GET /customer/profile` - Get profile
- `PATCH /customer/profile` - Update profile
- `GET /customer/products` - List products (public)
- `GET /customer/services` - List services (public)
- `POST /customer/orders` - Create order
- `GET /customer/orders` - List orders
- `GET /customer/orders/{id}` - Get order detail
- `POST /customer/orders/{id}/cancel` - Cancel order
- `GET /customer/warranties` - List warranties

**Payment Endpoints (3)**
- `POST /payments/create` - Create payment
- `GET /payments/{id}/status` - Get payment status
- `POST /payments/webhook/sepay` - Sepay webhook (public)

**Documentation**
- Full API reference: `docs/api-reference.md`
- Quick reference: `docs/api-quick-reference.md`
- Interactive docs: `/api/docs` (Swagger UI)

### Data Models & Relationships

**User Domain**
```
User (custom model)
├── phone (unique)
├── role (customer|staff|admin)
├── is_phone_verified
└── Relations:
    ├── CustomerProfile (OneToOne, cascade)
    └── StaffProfile (OneToOne, cascade)

CustomerProfile
├── default_address
├── district, city
├── notes
└── customer_location

StaffProfile
├── employee_code (unique)
├── skills (JSON: installation, repair, maintenance)
├── certifications (JSON)
├── is_available
├── max_daily_jobs
└── hourly_rate
```

**Product & Service Domain**
```
Product (SoftDelete)
├── category (AC_UNIT|PART|ACCESSORY)
├── name, brand, model_number
├── price, warranty_months
├── stock_quantity

Service (SoftDelete)
├── service_type (INSTALLATION|MAINTENANCE|REPAIR)
├── base_price
├── estimated_duration_mins
├── required_skills (JSON array)

Warranty (SoftDelete)
├── user (FK)
├── product (FK, nullable)
├── service (FK, nullable)
├── serial_number, purchase_date, expiry_date
└── is_valid property
```

**Scheduling Domain**
```
Equipment (SoftDelete)
├── code (unique)
├── name, description
├── quantity_available

ServiceEquipment
├── service (FK)
├── equipment (FK)
├── quantity_required
└── Unique(service, equipment)
```

**Soft Delete Pattern**
- All main entities use SoftDeleteModel
- `objects` manager filters deleted records
- `all_objects` manager includes deleted records
- Maintains data integrity while supporting undo operations

## Data Flow Examples

### Customer Service Request Flow
```
1. Customer browses services (GET /customer/services)
2. Selects service, enters details
3. Creates request (POST /customer/requests)
4. System finds matching staff (scheduling service)
5. Staff gets notification
6. Customer gets request ID
7. Customer checks status (GET /customer/requests/{id})
```

### Staff Job Assignment Flow
```
1. Admin creates job (POST /admin/jobs)
2. Scheduling service suggests staff matches
3. Admin assigns (POST /admin/jobs/{id}/assign)
4. Staff gets notification
5. Staff accepts/declines (PATCH /staff/jobs/{id}/accept)
6. System updates availability
7. Job scheduled for date/time
```

## Infrastructure & Deployment

### Development
- Backend: Django dev server on port 8000
- Frontend: Next.js dev server on port 3000
- Database: PostgreSQL (local or Docker)
- Env vars: `.env.example` template

### Production Ready
- API documentation: Swagger UI at `/api/v1/docs`
- Health checks enabled
- Soft deletes for data protection
- JWT token refresh mechanism
- CORS configured
- Rate limiting (planned)

## Security Architecture

### Frontend
- JWT tokens stored in localStorage (httpOnly cookies recommended for production)
- Tokens cleared on logout
- Automatic token refresh before expiry
- Protected routes check authentication
- Role-based access control

### Backend
- JWT authentication via django-ninja-jwt
- Role-based API endpoint access
- Input validation via Pydantic schemas
- Soft deletes prevent hard data loss
- Environment-based configuration

### Data Protection
- Passwords hashed via Django
- Phone numbers masked in logs
- OTP codes time-limited
- Payment data minimal retention
- GDPR-ready soft delete model

## Technology Selection Rationale

**Frontend**
- Next.js: Industry standard, App Router, SSR, built-in optimization
- React 19: Latest with compiler improvements
- shadcn/ui: Production-ready components, customizable, Tailwind-based
- TanStack Query: Reduces boilerplate, automatic caching, syncing
- Zod + React Hook Form: Type-safe forms, minimal bundle size

**Backend**
- Django Ninja: Fast REST API, OpenAPI docs, minimal boilerplate
- PostgreSQL: ACID compliance, spatial data support, reliability
- django-ninja-jwt: Lightweight JWT implementation, works with Ninja
- Pydantic: Schema validation, auto OpenAPI schemas

## Testing Strategy

**Frontend**
- Unit tests: Component logic (Vitest)
- Integration tests: API interactions
- E2E tests: User workflows (Playwright/Cypress planned)
- Coverage target: 80%+

**Backend**
- Unit tests: Model/service logic
- Integration tests: API endpoints with database
- Fixture-based: Reproducible test data
- Coverage target: 85%+

## Performance Considerations

**Frontend**
- Code splitting via Next.js dynamic imports
- Image optimization with next/image
- Lazy loading for route components
- React Query caching strategy
- CSS-in-JS via Tailwind (atomic)

**Backend**
- Database indexing on frequently queried fields
- Query optimization with select_related/prefetch_related
- Pagination for large datasets
- Caching for read-heavy endpoints (planned)
- Async task queue for long operations (planned)

## Monitoring & Logging

**Frontend**
- Error boundaries for component failures
- API error logging
- Performance metrics (Lighthouse)
- User analytics (planned)

**Backend**
- API request logging (Django logging)
- Error tracking (Sentry integration planned)
- Performance monitoring (APM planned)
- Database query profiling

## Future Enhancements

1. **Mobile Apps**: React Native for customer/staff apps
2. **Real-time Updates**: WebSocket for job notifications
3. **Advanced Scheduling**: ML-based staff matching
4. **Offline Mode**: Offline-first Progressive Web App
5. **Multi-language**: i18n beyond current support
6. **Analytics**: Customer insights and reports
