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

1. [x] Project Setup - Django structure, settings, base models
2. [x] Core Models - Products, services, warranties, profiles (COMPLETE - 12/17/2025)
3. [ ] Auth System - OTP, JWT, role-based access
4. [ ] Customer APIs - Requests, history, catalog
5. [ ] Staff APIs - Jobs, leave, swaps, equipment
6. [ ] Admin APIs - Scheduling, assignments, reports
7. [ ] Payment Integration - Sepay webhooks, VietQR
8. [ ] Testing & Documentation - Full coverage, API docs

### Phase 2 Deliverables
- **Users**: CustomerProfile, StaffProfile models with skills/availability tracking
- **Products**: Product catalog (AC units, parts, accessories) with stock management
- **Services**: Service offerings (installation, maintenance, repair) with required skills
- **Warranties**: Warranty tracking for products/services with validity checks
- **Equipment**: Tools/equipment management with service requirements linking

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

**Current Phase**: 2 (Core Models) - Complete (12/17/2025)
**Next Phase**: 3 (Auth System)
