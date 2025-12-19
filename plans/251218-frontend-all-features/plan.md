# Next.js Frontend Implementation Plan

**Project**: AC Management System Frontend
**Date**: 2024-12-18
**Tech Stack**: Next.js 14+ (App Router), Tailwind CSS, shadcn/ui, TanStack Query

## Overview

Single Next.js app with role-based routing serving 3 portals:
- `/customer/*` - Customer portal (OTP auth)
- `/staff/*` - Staff portal (password auth)
- `/admin/*` - Admin dashboard (password auth)

## Architecture

```
frontend/
├── src/
│   ├── app/
│   │   ├── (auth)/           # Auth pages (login, otp)
│   │   ├── customer/         # Customer portal
│   │   ├── staff/            # Staff portal
│   │   ├── admin/            # Admin dashboard
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/               # shadcn/ui components
│   │   └── shared/           # Shared components
│   ├── lib/
│   │   ├── api/              # API client + hooks
│   │   └── auth/             # Auth context + helpers
│   └── types/                # TypeScript types
```

## Phases

| Phase | Focus | Est. Time | Status |
|-------|-------|-----------|--------|
| 1 | Project Setup + Auth | 3-4 days | **DONE** (2025-12-18) |
| 2 | Customer Portal | 4-5 days | **DONE** (2025-12-19) |
| 3 | Staff Portal | 4-5 days | Pending |
| 4 | Admin Dashboard | 5-6 days | Pending |
| 5 | Testing + Polish | 2-3 days | Pending |

**Total**: 18-23 days | **Progress**: Phase 2 Complete (40%)

## Key Decisions

1. **API Client**: Axios + TanStack Query for caching/mutations
2. **Auth Storage**: httpOnly cookies (access) + localStorage (refresh)
3. **Form Handling**: React Hook Form + Zod validation
4. **State**: React Query for server state, Zustand for UI state
5. **i18n**: next-intl for Vietnamese locale

## Dependencies

- Backend API running at http://localhost:8000
- API endpoints documented in `plans/reports/scout-backend-api.md`

## Phase Files

- `phase-01-setup-auth.md` - Project scaffolding, auth flows
- `phase-02-customer-portal.md` - Customer features
- `phase-03-staff-portal.md` - Staff features
- `phase-04-admin-dashboard.md` - Admin features
- `phase-05-testing-polish.md` - Testing, polish, deployment

## Success Criteria

- [x] Phase 1: Project Setup + Auth (COMPLETE)
- [ ] All 3 portals functional with proper auth
- [ ] Mobile-responsive design
- [ ] Vietnamese locale support
- [ ] Error handling + loading states
- [ ] Type-safe API integration

## Phase 1 Completion Summary

**Completed**: 2025-12-18

All deliverables for Phase 1 have been successfully implemented and tested:
- Next.js 14 project with App Router configured
- shadcn/ui component library with 18 components installed
- Axios-based API client with JWT token refresh logic
- React Context-based auth system with guards
- OTP authentication flow for customers (phone-based)
- Password authentication for staff/admin (username/password)
- Role-based layout system for all 3 portals
- Vietnamese (vi) locale setup with next-intl
- Security headers configured
- Testing infrastructure (Vitest) with 22 passing tests

## Phase 2 Completion Summary

**Completed**: 2025-12-19

All deliverables for Phase 2 (Customer Portal) have been successfully implemented:

### TypeScript Types (`src/types/customer.ts`)
- Product, Service, Order, Warranty, CustomerProfile types
- Order status labels and colors for Vietnamese locale
- Create order input types

### API Client (`src/lib/api/customer.ts`, `src/lib/api/payment.ts`)
- Full CRUD operations for customer entities
- Query keys for React Query cache management
- Payment API with VietQR support

### UI Components (`src/components/customer/`)
- ProductCard - Product display with add to cart
- ServiceCard - Service display with pricing
- OrderCard - Order summary card
- OrderListItem - Compact order list item
- OrderStatusBadge - Status indicator badge
- PaymentSection - VietQR payment flow with polling
- WarrantyCard - Warranty info with expiry status
- MobileNav - Bottom navigation for mobile

### Pages
- Dashboard (`/customer`) - Quick actions + recent orders
- Products (`/customer/products`) - Catalog with search/filter
- Services (`/customer/services`) - Service catalog
- Orders (`/customer/orders`) - Tabbed view (active/history)
- Order Detail (`/customer/orders/[id]`) - Full order info + payment
- New Order (`/customer/orders/new`) - Multi-step order creation
- Warranties (`/customer/warranties`) - Valid/expired sections
- Profile (`/customer/profile`) - Edit info + addresses + logout

### Utilities
- formatCurrency - Vietnamese currency formatting
- formatDate, formatDateTime - Vietnamese date formatting

### Build & Tests
- Build successful with all routes
- 22 tests passing
