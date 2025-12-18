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
3. [ ] Auth System - OTP, JWT, role-based access
4. [ ] Customer APIs - Requests, history, catalog
5. [ ] Staff APIs - Jobs, leave, swaps, equipment
6. [ ] Admin APIs - Scheduling, assignments, reports
7. [ ] Payment Integration - Sepay webhooks, VietQR
8. [ ] Backend Testing & Optimization

**Frontend**
1. [x] Frontend Phase 1 - Setup & Auth (COMPLETE - 12/18/2025)
2. [ ] Customer Portal - Service requests, browsing, orders
3. [ ] Staff Dashboard - Job management, leave requests
4. [ ] Admin Console - Scheduling, assignments, reports
5. [ ] Payment Pages - Checkout, history, refunds
6. [ ] Frontend Testing - Component, integration tests
7. [ ] Production Build - Optimization, deployment config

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

## Status

**Backend**: Phase 2 (Core Models) - Complete (12/17/2025)
**Frontend**: Phase 1 (Setup & Auth) - Complete (12/18/2025)
**Next**: Backend Phase 3 (Auth System), Frontend Phase 2 (Customer Portal)
