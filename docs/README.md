# Documentation Index

AC Management System - Complete Documentation Guide

---

## Quick Navigation

### For API Integration

1. **[API Quick Reference](api-quick-reference.md)** (7 KB)
   - One-page endpoint lookup table
   - HTTP method, path, purpose for all 61 endpoints
   - Common request/response patterns
   - Error codes and authentication methods
   - **Best for:** Quick lookups during development

2. **[API Reference](api-reference.md)** (35 KB, 2031 lines)
   - Comprehensive documentation for all 61 endpoints
   - Detailed request/response examples with JSON
   - Field descriptions and validation rules
   - Error handling scenarios
   - Rate limiting and pagination details
   - Testing guide for development
   - **Best for:** Detailed endpoint documentation, integration

### For System Understanding

3. **[Project Overview & PDR](project-overview-pdr.md)**
   - Business requirements and features
   - Project phases and timeline
   - Success criteria and KPIs
   - Stakeholder information

4. **[System Architecture](system-architecture.md)**
   - Component diagram and flow
   - Tech stack details
   - Database schema overview
   - API structure and routers
   - Authentication flow

5. **[Code Standards](code-standards.md)**
   - Coding conventions
   - Error handling patterns
   - Testing strategies
   - Git workflow

6. **[Codebase Summary](codebase-summary.md)**
   - Directory structure
   - Module organization
   - Key classes and functions
   - File index

---

## Endpoint Summary

### Total: 61 Endpoints

**By Router:**

| Router | Count | New ✨ | Purpose |
|--------|-------|--------|---------|
| **Auth** | 5 | - | OTP, login, token refresh, user info |
| **Admin** | 29 | 5 | Scheduling, staff, orders, financials |
| **Staff** | 15 | 1 | Jobs, leave, swaps, salary |
| **Customer** | 9 | - | Profile, orders, warranties |
| **Payment** | 3 | - | Payments, webhooks |

### New in Phase 1 ✨

- `GET /admin/dashboard/stats` - Admin dashboard statistics
- `GET /admin/staff/{staff_id}` - Get staff detail
- `PUT /admin/staff/{staff_id}` - Update staff information
- `DELETE /admin/staff/{staff_id}` - Delete staff member
- `GET /staff/stats` - Staff dashboard statistics

---

## Authentication

All endpoints use **JWT Bearer tokens** except:
- `/auth/otp/send` (public)
- `/auth/otp/verify` (public)
- `/auth/login` (public)
- `/auth/refresh` (public)
- `/customer/products` (public)
- `/customer/services` (public)
- `/payment/webhook/sepay` (webhook with signature verification)

**Get Started:**
1. Send phone to `/auth/otp/send`
2. Verify OTP at `/auth/otp/verify`
3. Use returned tokens in `Authorization` header

---

## API Base URL

```
http://localhost:8000/api/v1
```

**Documentation Endpoints:**
- Swagger UI: `http://localhost:8000/api/v1/docs`
- OpenAPI JSON: `http://localhost:8000/api/v1/openapi.json`

---

## Common Patterns

### Request Headers
```
Content-Type: application/json
Authorization: Bearer {access_token}
```

### Response Format (Success)
```json
{
  "field1": "value",
  "field2": 123,
  "nested": {
    "key": "value"
  }
}
```

### Response Format (Error)
```json
{
  "error": "Descriptive error message",
  "detail": "Optional additional context"
}
```

### Date/Time Format
- Dates: `YYYY-MM-DD` (e.g., `2025-12-22`)
- Times: `HH:MM:SS` (e.g., `09:30:00`)
- Timestamps: ISO 8601 (e.g., `2025-12-22T09:30:00Z`)

### Currency Format
```json
{
  "amount": "1500.50",
  "total": "10000.00"
}
```

---

## Pagination

Supported on all list endpoints.

**Query Parameters:**
```
?limit=20&offset=40
```

**Response Headers:**
```
X-Total-Count: 153
```

---

## Error Handling

**HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Rate Limited
- `500` - Server Error

**Example Error:**
```json
{
  "error": "Invalid phone number format",
  "detail": "Use format +84xxxxxxxxx or 0xxxxxxxxx"
}
```

---

## Development Testing

### Mock OTP

In development mode, all OTP codes are: **`123456`**

**Accepted phone formats:**
- `0901234567` (local)
- `+84901234567` (international)
- `84901234567` (without +)

**Test Flow:**
```bash
# 1. Send OTP
curl -X POST http://localhost:8000/api/v1/auth/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phone": "0901234567"}'

# 2. Verify OTP (use code: 123456)
curl -X POST http://localhost:8000/api/v1/auth/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"phone": "0901234567", "code": "123456"}'

# 3. Use returned access token
curl -X GET http://localhost:8000/api/v1/auth/me \
  -H "Authorization: Bearer {access_token}"
```

---

## Rate Limiting

Some endpoints have rate limits:

| Endpoint | Limit | Window |
|----------|-------|--------|
| `/admin/dashboard/stats` | 60 requests | 1 minute |
| `/auth/otp/send` | 3 requests | 10 minutes (per phone) |

Response includes rate limit headers:
```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1640161200
```

---

## Role-Based Access Control (RBAC)

| Role | Description | Access |
|------|-------------|--------|
| `admin` | Administrator | All endpoints, full system access |
| `staff` | Service technician | Staff portal, own job/profile access |
| `customer` | Service customer | Customer portal, own order/profile access |

---

## Data Models Overview

### Key Entities

**Users**
- Customer: Phone-based authentication
- Staff: Username/password, skills, availability
- Admin: Username/password, full access

**Orders**
- Service requests from customers
- Contains items (products/services)
- Tracked through lifecycle: pending → completed

**Jobs**
- Scheduled work from orders
- Assigned to staff members
- Status: assigned → completed

**Payments**
- Sepay VietQR integration
- Order-based payment tracking
- Webhook for payment confirmation

**Staff Management**
- Leave requests (admin approval)
- Job transfers (peer-to-peer)
- Salary tracking (monthly reports)

---

## Integration Checklist

When integrating with this API:

- [ ] Read Authentication section
- [ ] Review endpoint Quick Reference
- [ ] Study request/response format in Full Reference
- [ ] Test endpoints with Swagger UI
- [ ] Implement error handling per Error Handling guide
- [ ] Test pagination for list endpoints
- [ ] Verify token refresh workflow
- [ ] Test role-based access control
- [ ] Handle rate limiting gracefully
- [ ] Implement webhook signature verification

---

## Troubleshooting

### Common Issues

**401 Unauthorized**
- Token missing or invalid
- Token expired (use `/auth/refresh`)
- Wrong role for endpoint

**403 Forbidden**
- Insufficient permissions
- User doesn't have required role
- Accessing other user's data

**404 Not Found**
- Resource ID incorrect
- Resource deleted
- Wrong endpoint path

**400 Bad Request**
- Invalid input format
- Missing required fields
- Validation error (check error.detail)

**429 Rate Limited**
- Too many requests to endpoint
- Wait for X-RateLimit-Reset timestamp
- Implement exponential backoff in client

### Quick Debug Steps

1. Check error message and `detail` field
2. Verify request format in API Reference
3. Test endpoint in Swagger UI (`/api/v1/docs`)
4. Check request headers (Authorization, Content-Type)
5. Verify data types match schema
6. For 404: confirm resource exists in system

---

## Documentation Files

| File | Size | Lines | Purpose |
|------|------|-------|---------|
| `api-reference.md` | 35 KB | 2031 | Full endpoint documentation |
| `api-quick-reference.md` | 7 KB | 296 | Quick lookup table |
| `project-overview-pdr.md` | - | - | Project requirements |
| `system-architecture.md` | - | - | System design |
| `code-standards.md` | - | - | Development guidelines |
| `codebase-summary.md` | - | - | Code organization |

---

## Support

### Documentation
- Full API Reference: See `api-reference.md`
- Quick Lookup: See `api-quick-reference.md`
- Code Examples: Check Swagger UI at `/api/v1/docs`

### Development
- Django Project: `src/` directory
- Frontend: `frontend/` directory
- Tests: `src/tests/` directory

### For Issues
1. Check error message in response
2. Review API Reference for endpoint details
3. Test in Swagger UI
4. Check GitHub issues
5. Contact development team

---

## Next Steps

### For New Developers
1. Read this README
2. Study System Architecture
3. Review API Quick Reference
4. Try endpoints in Swagger UI
5. Read Full API Reference for integration

### For Integration
1. Choose relevant endpoints
2. Study request/response format
3. Implement error handling
4. Add rate limiting handling
5. Test with real data

### For Contributions
1. Review Code Standards
2. Follow error handling patterns
3. Write tests
4. Document changes
5. Update relevant docs

---

**Last Updated:** 2025-12-22
**API Version:** 1.0.0
**Documentation Version:** 1.0.0

---

*For detailed information on any topic, see the corresponding documentation file listed in Quick Navigation.*
