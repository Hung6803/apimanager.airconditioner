# AC Management System - Project Overview (PDR)

## Project Summary

Backend API for air conditioning service management built with Django Ninja.

## Business Domain

- **Industry**: Air Conditioning Services (Installation, Maintenance, Repair)
- **Users**: Customers, Staff, Administrators
- **Core Functions**: Service requests, job scheduling, payments, staff management

## User Roles

| Role | Auth Method | Primary Functions |
|------|-------------|-------------------|
| Customer | Phone OTP (Zalo API) | Service requests, payments, history |
| Staff | Username/Password | Job management, leave, swaps |
| Admin | Username/Password | Scheduling, assignments, finances |

## Technical Stack

- **Runtime**: Python 3.12+
- **Framework**: Django 5.x + Django Ninja
- **Database**: PostgreSQL
- **Auth**: JWT (django-ninja-jwt)
- **Payments**: Sepay VietQR

## Implementation Phases

**Backend**
1. [x] Project Setup - Django structure, settings, base models
2. [x] Core Models - Products, services, warranties, profiles (COMPLETE - 12/17/2025)
3. [x] API Documentation - Complete API reference, OpenAPI docs (COMPLETE - 12/23/2025)
4. [ ] Auth System - OTP, JWT, role-based access
5. [ ] Customer APIs - Requests, history, catalog
6. [ ] Staff APIs - Jobs, leave, swaps, equipment
7. [ ] Admin APIs - Scheduling, assignments, reports
8. [ ] Payment Integration - Sepay webhooks, VietQR
9. [ ] Backend Testing & Optimization

**Frontend**
1. [x] Frontend Phase 1 - Setup & Auth (COMPLETE - 12/18/2025)
2. [x] Frontend Phase 2 - Integration Fixes (COMPLETE - 12/22/2025)
3. [x] Frontend Phase 3 - Admin Dashboard & Customer Portal (COMPLETE - 12/22/2025)
4. [x] Frontend Phase 4 - Testing & Polish (COMPLETE - 12/22/2025)
5. [ ] Frontend Phase 5 - Staff Portal & Production Build
6. [ ] Optimization & Deployment Config
7. [ ] Production Build

### Phase 2 Deliverables (Backend)
- **Users**: CustomerProfile, StaffProfile models with skills/availability tracking
- **Products**: Product catalog (AC units, parts, accessories) with stock management
- **Services**: Service offerings (installation, maintenance, repair) with required skills
- **Warranties**: Warranty tracking for products/services with validity checks
- **Equipment**: Tools/equipment management with service requirements linking

### Frontend Phase 1 Deliverables
- **Architecture**: Next.js 14+ App Router structure with feature-based routing
- **Auth System**: JWT token management, OTP login flow, auth context provider
- **API Client**: Axios with automatic token refresh, centralized error handling
- **Component Library**: 18 shadcn/ui components, reusable feature components
- **State Management**: Auth context, Zustand for UI state, TanStack Query for server state
- **Styling**: Tailwind CSS 4 with responsive design patterns
- **Testing**: Vitest setup with 22 initial tests, coverage infrastructure
- **Internationalization**: next-intl configuration for multi-language support

### Frontend Phase 2 Deliverables (Integration Fixes)
- **TypeScript Types**: AdminDashboardStats, StaffStats aligned with backend schemas
- **HTTP Method Corrections**: PUT → PATCH for admin job updates
- **Payload Structure Fixes**: Leave review {action, note} → {status, review_notes}
- **Parameter Conversion**: Date range → year/month for finance endpoints
- **Refetch Patterns**: Established post-mutation fetches for optimistic updates
- **Transfer Requests Clarification**: Documented job swap mechanism vs transfer requests
- **Fixed Endpoints**: 10 integration mismatches resolved (6 high, 4 medium priority)

## Key Features

### Customer Portal
- Phone-based registration with OTP
- Service request creation (maintenance/repair/installation)
- Product purchases
- Payment via VietQR
- Service history and warranties

### Staff Management
- Job assignment and acceptance
- Job transfer with salary transfer
- Leave requests
- Shift swapping
- Equipment/tools checklist
- Task-based salary calculation

### Admin Dashboard
- Semi-automatic scheduling with suggestions
- Staff assignment management
- Financial oversight
- System configuration

## API Endpoints

Base URL: `/api/v1/`

- `/health` - System health check
- `/auth/` - Authentication (OTP, login, tokens)
- `/customer/` - Customer operations
- `/staff/` - Staff operations
- `/admin/` - Admin operations
- `/payments/` - Payment processing

### Phase 3 Deliverables (API Documentation)
- **API Reference**: Complete endpoint documentation for all 61 endpoints (35 KB)
- **Quick Reference**: One-page lookup table for rapid integration
- **OpenAPI Generation**: Documentation for OpenAPI schema generation
- **System Architecture**: Updated with API structure and integration details
- **Code Standards**: API design guidelines and conventions

## Status

**Backend**: Phase 3 (API Documentation) - Complete (12/23/2025)
**Frontend**: Phase 4 (Testing & Polish) - Complete (12/22/2025)
**Documentation**: Phase 3 completion - Complete (12/23/2025)
**Next**: Backend Phase 4 (Auth System Implementation)
