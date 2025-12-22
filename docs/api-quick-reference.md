# API Quick Reference Card

**AC Management System API - Quick Lookup**

---

## Auth (5 endpoints)

| Method | Path | Purpose | Auth |
|--------|------|---------|------|
| POST | `/auth/otp/send` | Send OTP to phone | - |
| POST | `/auth/otp/verify` | Verify OTP, get tokens | - |
| POST | `/auth/login` | Staff/admin login | - |
| POST | `/auth/refresh` | Refresh access token | - |
| GET | `/auth/me` | Current user info | ✅ |

---

## Admin (29 endpoints)

### Scheduling (6)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/admin/scheduling/suggestions` | Staff suggestions |
| GET | `/admin/jobs` | List jobs (paginated) |
| POST | `/admin/jobs` | Create job |
| POST | `/admin/jobs/{job_id}/assign` | Assign staff |
| GET | `/admin/jobs/{job_id}/suggestions` | Job suggestions |
| POST | `/admin/scheduling/auto-assign` | Auto-assign jobs |

### Orders (1)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/admin/orders/manage` | List orders (paginated) |

### Leave (2)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/admin/leave-requests` | List leave requests (paginated) |
| POST | `/admin/leave-requests/{leave_id}/review` | Review leave |

### Staff (5)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/admin/staff` | List staff |
| POST | `/admin/staff` | Create staff |
| GET | `/admin/staff/{staff_id}` | Get staff detail ✨ |
| PUT | `/admin/staff/{staff_id}` | Update staff ✨ |
| DELETE | `/admin/staff/{staff_id}` | Delete staff ✨ |

### Financial (2)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/admin/finance/summary` | Monthly summary |
| GET | `/admin/finance/orders` | Orders finance (paginated) |

### Services (5)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/admin/services` | List services |
| POST | `/admin/services` | Create service |
| GET | `/admin/services/{service_id}` | Get service |
| PATCH | `/admin/services/{service_id}` | Update service |
| DELETE | `/admin/services/{service_id}` | Delete service |

### Skills (5)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/admin/skills` | List skills |
| POST | `/admin/skills` | Create skill |
| GET | `/admin/skills/{skill_id}` | Get skill |
| PATCH | `/admin/skills/{skill_id}` | Update skill |
| DELETE | `/admin/skills/{skill_id}` | Delete skill |

### Dashboard (1)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/admin/dashboard/stats` | Dashboard stats ✨ |

---

## Staff (15 endpoints)

### Profile (2)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/staff/profile` | Get profile |
| GET | `/staff/stats` | Dashboard stats ✨ |

### Jobs (6)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/staff/jobs` | List jobs (paginated) |
| GET | `/staff/jobs/{job_id}` | Get job detail |
| POST | `/staff/jobs/{job_id}/accept` | Accept job |
| POST | `/staff/jobs/{job_id}/start` | Start job |
| POST | `/staff/jobs/{job_id}/complete` | Complete job |
| POST | `/staff/jobs/{job_id}/transfer` | Transfer job |

### Leave (3)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/staff/leave-requests` | List leaves |
| POST | `/staff/leave-requests` | Create leave |
| DELETE | `/staff/leave-requests/{leave_id}` | Cancel leave |

### Swaps (3)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/staff/swap-requests/received` | Received swaps |
| GET | `/staff/swap-requests/sent` | Sent swaps |
| POST | `/staff/swap-requests/{swap_id}/accept` | Accept swap |
| POST | `/staff/swap-requests/{swap_id}/reject` | Reject swap |

### Salary (1)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/staff/salary/{year}/{month}` | Salary report |

---

## Customer (9 endpoints)

### Profile (2)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/customer/profile` | Get profile |
| PATCH | `/customer/profile` | Update profile |

### Catalog (2 - public)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/customer/products` | List products (paginated) |
| GET | `/customer/services` | List services (paginated) |

### Orders (3)
| Method | Path | Purpose |
|--------|------|---------|
| POST | `/customer/orders` | Create order |
| GET | `/customer/orders` | List orders (paginated) |
| GET | `/customer/orders/{order_id}` | Get order detail |
| POST | `/customer/orders/{order_id}/cancel` | Cancel order |

### Warranties (1)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/customer/warranties` | List warranties |

---

## Payment (3 endpoints)

| Method | Path | Purpose | Auth |
|--------|------|---------|------|
| POST | `/payment/create` | Create payment | ✅ |
| GET | `/payment/{payment_id}/status` | Check status | ✅ |
| POST | `/payment/webhook/sepay` | Webhook handler | - |

---

## Common Request Headers

```
Content-Type: application/json
Authorization: Bearer {access_token}
```

---

## Common Query Parameters

| Name | Type | Default | Example |
|------|------|---------|---------|
| `limit` | int | 20 | `?limit=50` |
| `offset` | int | 0 | `?offset=100` |
| `status` | string | - | `?status=pending` |
| `date_from` | date | - | `?date_from=2025-12-01` |
| `date_to` | date | - | `?date_to=2025-12-31` |

---

## Error Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 429 | Rate Limited |
| 500 | Server Error |

---

## Response Format

**Success:**
```json
{
  "field1": "value",
  "field2": 123
}
```

**Error:**
```json
{
  "error": "Message",
  "detail": "Optional details"
}
```

---

## Date/Time Formats

| Type | Format | Example |
|------|--------|---------|
| Date | YYYY-MM-DD | 2025-12-22 |
| Time | HH:MM:SS | 09:30:00 |
| DateTime | ISO 8601 | 2025-12-22T09:30:00Z |

---

## Authentication

**OTP Flow (Customers):**
1. POST `/auth/otp/send` → Get OTP code
2. POST `/auth/otp/verify` → Get tokens

**Password Flow (Staff/Admin):**
1. POST `/auth/login` → Get tokens

**Token Refresh:**
- POST `/auth/refresh` → New tokens

**Current User:**
- GET `/auth/me` → User info

---

## Rate Limits

| Endpoint | Limit |
|----------|-------|
| `/admin/dashboard/stats` | 60 req/min |
| `/auth/otp/send` | 3 req/10min (per phone) |

---

## Pagination

**Request:**
```
GET /admin/jobs?limit=20&offset=40
```

**Response Header:**
```
X-Total-Count: 153
```

**Calculation:**
- Total Pages: `ceil(total_count / limit)`
- Current Page: `offset / limit + 1`

---

## Development Testing

**Mock OTP Code:** `123456`

**Phone Formats:**
- `0901234567`
- `+84901234567`
- `84901234567`

**Swagger:** `http://localhost:8000/api/v1/docs`

---

## New in Phase 1 ✨

- `GET /admin/dashboard/stats` - Dashboard statistics
- `GET /admin/staff/{staff_id}` - Get staff detail
- `PUT /admin/staff/{staff_id}` - Update staff
- `DELETE /admin/staff/{staff_id}` - Delete staff
- `GET /staff/stats` - Staff statistics

---

**For full documentation:** See `docs/api-reference.md`

**Last Updated:** 2025-12-22
