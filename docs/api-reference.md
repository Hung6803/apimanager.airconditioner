# AC Management System - API Reference

**Version:** 1.0.0
**Last Updated:** 2025-12-22
**Base URL:** `http://localhost:8000/api/v1`

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Common Patterns](#common-patterns)
4. [Auth Endpoints](#auth-endpoints)
5. [Admin Endpoints](#admin-endpoints)
6. [Staff Endpoints](#staff-endpoints)
7. [Customer Endpoints](#customer-endpoints)
8. [Payment Endpoints](#payment-endpoints)
9. [Common Schemas](#common-schemas)
10. [Error Handling](#error-handling)
11. [Pagination](#pagination)

---

## Overview

AC Management System API provides three main portals:
- **Customer Portal**: Service requests, order tracking, payments
- **Staff Portal**: Job management, leave requests, salary tracking
- **Admin Portal**: Scheduling, staff management, financials

**Total Endpoints:** 61

**Router Breakdown:**
- Auth: 5 endpoints
- Admin: 29 endpoints
- Staff: 15 endpoints
- Customer: 9 endpoints
- Payment: 3 endpoints

---

## Authentication

### Token Types

**JWT (JSON Web Token)** - Used for all authenticated endpoints.

```
Authorization: Bearer {access_token}
```

### Token Expiry & Refresh

- **Access Token:** Short-lived (typically 5-15 minutes)
- **Refresh Token:** Long-lived (typically 7 days)

Use `/auth/refresh` endpoint to get new tokens before expiry.

### Role-Based Access Control

| Role | Access |
|------|--------|
| `admin` | All endpoints |
| `staff` | Staff portal endpoints + own data |
| `customer` | Customer portal endpoints + own data |

---

## Common Patterns

### Request Headers

```
Content-Type: application/json
Authorization: Bearer {access_token}
```

### Response Format

All responses follow this structure:

**Success (2xx):**
```json
{
  "data": { /* response payload */ },
  "status": "success"
}
```

**Error (4xx/5xx):**
```json
{
  "error": "Error message",
  "detail": "Additional details (optional)"
}
```

### Date/Time Format

- **Dates:** `YYYY-MM-DD` (ISO 8601)
- **Times:** `HH:MM:SS` (24-hour format)
- **Timestamps:** ISO 8601 with timezone

### Decimal Format

Currency and payments use string format to prevent precision loss:
```json
{
  "amount": "1500.50",
  "total_payment": "25000.00"
}
```

---

## Auth Endpoints

### 1. Send OTP
**POST** `/auth/otp/send`

Send OTP code to customer phone. Rate limited: max 3 requests per phone per 10 minutes.

**Authentication:** None (public)

**Request:**
```json
{
  "phone": "0901234567"
}
```

**Phone Formats Accepted:**
- `0901234567` (local format)
- `+84901234567` (international)
- `84901234567` (without plus)

**Response (200):**
```json
{
  "message": "OTP sent successfully",
  "request_id": "req_123abc"
}
```

**Errors:**
- `400`: Too many OTP requests
- `400`: Invalid phone format

---

### 2. Verify OTP
**POST** `/auth/otp/verify`

Verify OTP code and receive JWT tokens. Auto-creates customer account on first verification.

**Authentication:** None (public)

**Request:**
```json
{
  "phone": "0901234567",
  "code": "123456"
}
```

**Response (200):**
```json
{
  "access": "eyJhbGciOiJIUzI1NiIs...",
  "refresh": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Errors:**
- `400`: No valid OTP found
- `400`: Invalid OTP code (shows remaining attempts)
- `400`: OTP expired

---

### 3. Login (Staff/Admin)
**POST** `/auth/login`

Password-based login for staff and admin. Customers must use OTP auth.

**Authentication:** None (public)

**Request:**
```json
{
  "username": "staff_user123",
  "password": "SecurePassword123"
}
```

**Response (200):**
```json
{
  "access": "eyJhbGciOiJIUzI1NiIs...",
  "refresh": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Errors:**
- `401`: Invalid username or password
- `401`: Customers must use OTP authentication
- `401`: Account is disabled

---

### 4. Refresh Token
**POST** `/auth/refresh`

Get new access token using refresh token.

**Authentication:** None (public)

**Request:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200):**
```json
{
  "access": "eyJhbGciOiJIUzI1NiIs...",
  "refresh": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Errors:**
- `400`: Invalid or expired refresh token

---

### 5. Get Current User
**GET** `/auth/me`

Get authenticated user information.

**Authentication:** Required (any role)

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "phone": "0901234567",
  "username": "customer_user",
  "role": "customer",
  "is_phone_verified": true
}
```

**Errors:**
- `401`: Not authenticated

---

## Admin Endpoints

Admin endpoints require `admin` role. All 29 endpoints support pagination where indicated.

### Scheduling & Job Management

#### 6. Get Staff Suggestions
**GET** `/admin/scheduling/suggestions`

Get ranked staff suggestions for job assignment based on skills, availability, and workload.

**Query Parameters:**
- `target_date` (required): `YYYY-MM-DD`
- `service_types` (required): Comma-separated list (e.g., `installation,repair`)
- `district` (required): Customer district

**Response (200):**
```json
[
  {
    "staff_id": "550e8400-e29b-41d4-a716-446655440000",
    "staff_name": "Nguyễn Văn A",
    "score": 95.5,
    "reasons": [
      "Has installation skill",
      "Available on date",
      "Only 1 job scheduled"
    ],
    "warnings": []
  }
]
```

---

#### 7. List Jobs
**GET** `/admin/jobs`

List all jobs with optional filters. Paginated.

**Query Parameters:**
- `status` (optional): `pending`, `assigned`, `accepted`, `in_progress`, `completed`
- `date_from` (optional): `YYYY-MM-DD`
- `date_to` (optional): `YYYY-MM-DD`
- `unassigned` (optional): `true|false`

**Response (200):**
```json
[
  {
    "id": "job_123abc",
    "order_id": "order_456def",
    "order_number": "ORD-2025-001",
    "status": "assigned",
    "service_name": "AC Installation",
    "customer_name": "Trần Thị B",
    "customer_phone": "0912345678",
    "customer_address": "123 Nguyễn Hue, District 1",
    "address": "123 Nguyễn Hue, District 1",
    "scheduled_date": "2025-12-25",
    "scheduled_time": "09:00:00",
    "scheduled_time_slot": "Morning",
    "assigned_staff": "Nguyễn Văn A",
    "staff_phone": "0901234567",
    "notes": "Customer prefers morning",
    "total": "3000.00",
    "base_payment": "1500.00",
    "completed_at": null,
    "completion_notes": "",
    "signature": null,
    "created_at": "2025-12-22T10:30:00Z"
  }
]
```

---

#### 8. Create Job
**POST** `/admin/jobs`

Create job from customer order.

**Request:**
```json
{
  "order_id": "order_456def",
  "scheduled_date": "2025-12-25",
  "scheduled_time": "09:00:00",
  "estimated_duration_mins": 120,
  "base_payment": "1500.00"
}
```

**Response (201):**
```json
{
  "id": "job_123abc",
  "message": "Job created"
}
```

**Errors:**
- `404`: Order not found
- `400`: Invalid date/time

---

#### 9. Assign Job to Staff
**POST** `/admin/jobs/{job_id}/assign`

Manually assign staff to job.

**Path Parameters:**
- `job_id`: Job UUID

**Request:**
```json
{
  "staff_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response (200):**
```json
{
  "message": "Job assigned to Nguyễn Văn A"
}
```

**Errors:**
- `404`: Job or staff not found
- `400`: Invalid staff ID

---

#### 10. Get Job Suggestions
**GET** `/admin/jobs/{job_id}/suggestions`

Get staff suggestions for specific job.

**Path Parameters:**
- `job_id`: Job UUID

**Response (200):**
```json
[
  {
    "staff_id": "550e8400-e29b-41d4-a716-446655440000",
    "staff_name": "Nguyễn Văn A",
    "score": 98.0,
    "reasons": ["Exact skill match"],
    "warnings": []
  }
]
```

---

#### 11. Update Job
**PATCH** `/admin/jobs/{job_id}`

Update job details.

**Path Parameters:**
- `job_id`: Job UUID

**Request (partial update):**
```json
{
  "scheduled_date": "2025-12-26",
  "scheduled_time": "14:00:00",
  "base_payment": "2000.00"
}
```

**Response (200):**
```json
{
  "message": "Job updated"
}
```

---

#### 12. Auto-Assign Jobs
**POST** `/admin/scheduling/auto-assign`

Auto-assign unassigned jobs in date range using algorithm.

**Query Parameters:**
- `date_from` (required): `YYYY-MM-DD`
- `date_to` (required): `YYYY-MM-DD`

**Response (200):**
```json
{
  "assigned": [
    {
      "job_id": "job_123abc",
      "staff_name": "Nguyễn Văn A"
    }
  ],
  "unassigned": [
    {
      "job_id": "job_456def",
      "reason": "No matching staff found"
    }
  ],
  "assigned_count": 5
}
```

---

### Order Management

#### 13. List Orders for Management
**GET** `/admin/orders/manage`

List customer orders for job creation. Paginated.

**Query Parameters:**
- `status` (optional): `pending`, `confirmed`, `scheduled`, `completed`, `cancelled`
- `preferred_date` (optional): `YYYY-MM-DD`
- `search` (optional): Search by order number, phone, or address
- `has_job` (optional): `true|false`

**Response (200):**
```json
[
  {
    "id": "order_456def",
    "order_number": "ORD-2025-001",
    "status": "pending",
    "payment_status": "unpaid",
    "customer_name": "Trần Thị B",
    "customer_phone": "0912345678",
    "district": "District 1",
    "address": "123 Nguyễn Hue",
    "preferred_date": "2025-12-25",
    "preferred_time_slot": "Morning",
    "service_types": ["installation"],
    "total": "3000.00",
    "created_at": "2025-12-22T10:30:00Z",
    "has_job": false
  }
]
```

---

### Leave Management

#### 14. List Leave Requests
**GET** `/admin/leave-requests`

List staff leave requests for review. Paginated.

**Query Parameters:**
- `status` (optional): `pending`, `approved`, `rejected`, `cancelled`

**Response (200):**
```json
[
  {
    "id": "leave_789ghi",
    "staff_name": "Nguyễn Văn A",
    "start_date": "2025-12-25",
    "end_date": "2025-12-27",
    "reason": "Family event",
    "status": "pending",
    "created_at": "2025-12-22T10:00:00Z"
  }
]
```

---

#### 15. Review Leave Request
**POST** `/admin/leave-requests/{leave_id}/review`

Approve or reject staff leave request.

**Path Parameters:**
- `leave_id`: Leave request UUID

**Request:**
```json
{
  "status": "approved",
  "review_notes": "Approved - ensure job coverage"
}
```

**Response (200):**
```json
{
  "message": "Leave request approved"
}
```

**Errors:**
- `404`: Leave request not found
- `400`: Request already reviewed
- `400`: Invalid status (must be "approved" or "rejected")

---

### Staff Management

#### 16. List Staff
**GET** `/admin/staff`

List all staff members.

**Query Parameters:**
- `available_only` (optional): `true|false` - Show only available staff

**Response (200):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "username": "staff_user123",
    "full_name": "Nguyễn Văn A",
    "employee_code": "EMP-001",
    "skills": ["installation", "maintenance"],
    "is_available": true,
    "jobs_today": 2
  }
]
```

---

#### 17. Create Staff
**POST** `/admin/staff`

Create new staff member.

**Request:**
```json
{
  "username": "staff_user123",
  "password": "SecurePass123",
  "first_name": "Nguyễn",
  "last_name": "Văn A",
  "phone": "0901234567",
  "employee_code": "EMP-001",
  "skills": ["installation", "repair"],
  "max_daily_jobs": 4
}
```

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Staff created"
}
```

**Errors:**
- `400`: Username already exists
- `400`: Employee code already exists

---

#### 18. Get Staff Detail ✨
**GET** `/admin/staff/{staff_id}`

Get detailed staff information including job statistics.

**Path Parameters:**
- `staff_id`: Staff user UUID

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "username": "staff_user123",
  "first_name": "Nguyễn",
  "last_name": "Văn A",
  "phone": "0901234567",
  "email": "staff@acmanagement.com",
  "employee_code": "EMP-001",
  "skills": ["installation", "repair"],
  "is_available": true,
  "max_daily_jobs": 4,
  "jobs_total": 45,
  "jobs_completed": 42,
  "jobs_today": 2,
  "created_at": "2025-01-15T09:00:00Z"
}
```

**Errors:**
- `404`: Staff not found

---

#### 19. Update Staff ✨
**PUT** `/admin/staff/{staff_id}`

Update staff member information. All fields optional.

**Path Parameters:**
- `staff_id`: Staff user UUID

**Request:**
```json
{
  "username": "new_username",
  "password": "NewPassword123",
  "first_name": "Nguyễn",
  "last_name": "Văn A",
  "phone": "0901234567",
  "email": "newemail@acmanagement.com",
  "employee_code": "EMP-001-NEW",
  "skills": ["installation", "repair", "maintenance"],
  "max_daily_jobs": 5,
  "is_available": true
}
```

**Response (200):**
```json
{
  "message": "Staff updated successfully"
}
```

**Errors:**
- `404`: Staff not found
- `400`: Username already exists
- `400`: Employee code already exists
- `400`: Empty field values
- `400`: Password < 6 characters
- `400`: Max daily jobs < 1

---

#### 20. Delete Staff ✨
**DELETE** `/admin/staff/{staff_id}`

Soft delete staff member (sets is_active=False). Cannot delete staff with active jobs.

**Path Parameters:**
- `staff_id`: Staff user UUID

**Response (200):**
```json
{
  "message": "Staff Nguyễn Văn A deleted successfully"
}
```

**Errors:**
- `404`: Staff not found
- `400`: Staff has active jobs (show count)

---

### Financial Management

#### 21. Get Financial Summary
**GET** `/admin/finance/summary`

Get monthly financial summary including revenue and staff payments.

**Query Parameters:**
- `year` (required): e.g., `2025`
- `month` (required): `1-12`

**Response (200):**
```json
{
  "period": "2025-12",
  "total_revenue": "150000.00",
  "total_staff_payments": "75000.00",
  "orders_completed": 28,
  "orders_pending": 5
}
```

---

#### 22. List Orders Finance
**GET** `/admin/finance/orders`

List orders for financial review. Paginated.

**Query Parameters:**
- `year` (required): e.g., `2025`
- `month` (required): `1-12`
- `payment_status` (optional): `paid`, `unpaid`, `pending`

**Response (200):**
```json
[
  {
    "id": "order_456def",
    "order_number": "ORD-2025-001",
    "total": "3000.00",
    "payment_status": "paid",
    "created_at": "2025-12-22T10:30:00Z"
  }
]
```

---

### Service Management

#### 23. List Services
**GET** `/admin/services`

List all active services for staff skill selection.

**Response (200):**
```json
[
  {
    "id": "service_123abc",
    "name": "AC Installation",
    "service_type": "installation",
    "description": "Professional AC unit installation",
    "base_price": "1500.00",
    "estimated_duration_mins": 120
  }
]
```

---

#### 24. Create Service
**POST** `/admin/services`

Create new service.

**Request:**
```json
{
  "name": "AC Installation",
  "service_type": "installation",
  "description": "Professional AC unit installation",
  "base_price": "1500.00",
  "estimated_duration_mins": 120
}
```

**Response (201):**
```json
{
  "id": "service_123abc",
  "name": "AC Installation",
  "service_type": "installation",
  "description": "Professional AC unit installation",
  "base_price": "1500.00",
  "estimated_duration_mins": 120
}
```

**Errors:**
- `400`: Service with this name already exists

---

#### 25. Get Service
**GET** `/admin/services/{service_id}`

Get service by ID.

**Path Parameters:**
- `service_id`: Service UUID

**Response (200):**
```json
{
  "id": "service_123abc",
  "name": "AC Installation",
  "service_type": "installation",
  "description": "Professional AC unit installation",
  "base_price": "1500.00",
  "estimated_duration_mins": 120
}
```

**Errors:**
- `404`: Service not found

---

#### 26. Update Service
**PATCH** `/admin/services/{service_id}`

Update service details.

**Path Parameters:**
- `service_id`: Service UUID

**Request:**
```json
{
  "name": "AC Installation Premium",
  "base_price": "2000.00"
}
```

**Response (200):**
```json
{
  "id": "service_123abc",
  "name": "AC Installation Premium",
  "service_type": "installation",
  "description": "Professional AC unit installation",
  "base_price": "2000.00",
  "estimated_duration_mins": 120
}
```

---

#### 27. Delete Service
**DELETE** `/admin/services/{service_id}`

Soft delete service.

**Path Parameters:**
- `service_id`: Service UUID

**Response (200):**
```json
{
  "message": "Service deleted"
}
```

---

### Skill Management

#### 28. List Skills
**GET** `/admin/skills`

List all active skills for staff skill assignment.

**Response (200):**
```json
[
  {
    "id": "skill_123abc",
    "name": "AC Installation",
    "description": "Install air conditioning systems"
  }
]
```

---

#### 29. Create Skill
**POST** `/admin/skills`

Create new skill.

**Request:**
```json
{
  "name": "AC Installation",
  "description": "Install air conditioning systems"
}
```

**Response (201):**
```json
{
  "id": "skill_123abc",
  "name": "AC Installation",
  "description": "Install air conditioning systems"
}
```

**Errors:**
- `400`: Skill with this name already exists

---

#### 30. Get Skill
**GET** `/admin/skills/{skill_id}`

Get skill by ID.

**Path Parameters:**
- `skill_id`: Skill UUID

**Response (200):**
```json
{
  "id": "skill_123abc",
  "name": "AC Installation",
  "description": "Install air conditioning systems"
}
```

---

#### 31. Update Skill
**PATCH** `/admin/skills/{skill_id}`

Update skill details.

**Path Parameters:**
- `skill_id`: Skill UUID

**Request:**
```json
{
  "description": "Install and configure air conditioning systems"
}
```

**Response (200):**
```json
{
  "id": "skill_123abc",
  "name": "AC Installation",
  "description": "Install and configure air conditioning systems"
}
```

---

#### 32. Delete Skill
**DELETE** `/admin/skills/{skill_id}`

Soft delete skill.

**Path Parameters:**
- `skill_id`: Skill UUID

**Response (200):**
```json
{
  "message": "Skill deleted"
}
```

---

### Dashboard

#### 33. Get Dashboard Stats ✨
**GET** `/admin/dashboard/stats`

Get admin dashboard statistics. Rate limited: 60 requests per minute.

**Response (200):**
```json
{
  "jobs_pending": 5,
  "jobs_today": 8,
  "orders_pending": 12,
  "orders_this_week": 45,
  "staff_available": 18,
  "staff_total": 20,
  "leave_requests_pending": 2
}
```

---

## Staff Endpoints

Staff endpoints require `staff` role. Authenticated staff access only their own data.

### Profile & Stats

#### 34. Get Staff Profile
**GET** `/staff/profile`

Get authenticated staff profile.

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "employee_code": "EMP-001",
  "name": "Nguyễn Văn A",
  "skills": ["installation", "repair"],
  "is_available": true,
  "max_daily_jobs": 4
}
```

---

#### 35. Get Staff Stats ✨
**GET** `/staff/stats`

Get staff dashboard statistics including jobs and earnings.

**Response (200):**
```json
{
  "jobs_today": 2,
  "jobs_this_week": 8,
  "jobs_pending": 1,
  "jobs_in_progress": 1,
  "jobs_completed_month": 22,
  "earnings_month": "45000.00"
}
```

---

### Job Management

#### 36. List Assigned Jobs
**GET** `/staff/jobs`

List staff's assigned jobs. Paginated.

**Query Parameters:**
- `status` (optional): `assigned`, `accepted`, `in_progress`, `completed`
- `date_from` (optional): `YYYY-MM-DD`
- `date_to` (optional): `YYYY-MM-DD`

**Response (200):**
```json
[
  {
    "id": "job_123abc",
    "order_number": "ORD-2025-001",
    "status": "assigned",
    "scheduled_date": "2025-12-25",
    "scheduled_time": "09:00:00",
    "customer_address": "123 Nguyễn Hue, District 1",
    "customer_phone": "0912345678",
    "estimated_duration_mins": 120
  }
]
```

---

#### 37. Get Job Details
**GET** `/staff/jobs/{job_id}`

Get complete job details including items and equipment.

**Path Parameters:**
- `job_id`: Job UUID

**Response (200):**
```json
{
  "id": "job_123abc",
  "order_number": "ORD-2025-001",
  "status": "assigned",
  "scheduled_date": "2025-12-25",
  "scheduled_time": "09:00:00",
  "customer_address": "123 Nguyễn Hue, District 1",
  "customer_phone": "0912345678",
  "estimated_duration_mins": 120,
  "order_items": [
    {
      "id": "item_123",
      "product_name": "Daikin Air Conditioner",
      "service_name": null,
      "quantity": 1
    }
  ],
  "equipment": [
    {
      "id": "eq_123",
      "equipment_name": "Installation kit",
      "quantity_required": 1,
      "is_checked_out": false
    }
  ],
  "completion_notes": "",
  "base_payment": "1500.00",
  "bonus_payment": "0.00",
  "started_at": null,
  "completed_at": null
}
```

**Errors:**
- `404`: Job not found or not assigned to staff

---

#### 38. Accept Job
**POST** `/staff/jobs/{job_id}/accept`

Accept an assigned job.

**Path Parameters:**
- `job_id`: Job UUID

**Response (200):**
```json
{
  "message": "Job accepted"
}
```

**Errors:**
- `404`: Job not found
- `400`: Job cannot be accepted in current status

---

#### 39. Start Job
**POST** `/staff/jobs/{job_id}/start`

Start working on accepted job.

**Path Parameters:**
- `job_id`: Job UUID

**Response (200):**
```json
{
  "message": "Job started"
}
```

**Errors:**
- `404`: Job not found
- `400`: Job must be accepted before starting

---

#### 40. Complete Job
**POST** `/staff/jobs/{job_id}/complete`

Mark job as completed with notes and signature.

**Path Parameters:**
- `job_id`: Job UUID

**Request:**
```json
{
  "completion_notes": "AC unit installed and tested successfully",
  "customer_signature": "base64_encoded_signature_or_null"
}
```

**Response (200):**
```json
{
  "message": "Job completed"
}
```

**Errors:**
- `404`: Job not found
- `400`: Job must be in progress to complete

---

#### 41. Request Job Transfer
**POST** `/staff/jobs/{job_id}/transfer`

Request to transfer job to another staff member.

**Path Parameters:**
- `job_id`: Job UUID

**Request:**
```json
{
  "target_staff_id": "550e8400-e29b-41d4-a716-446655440001",
  "reason": "Scheduling conflict on that date"
}
```

**Response (200):**
```json
{
  "message": "Transfer request created"
}
```

**Errors:**
- `404`: Job not found
- `400`: Cannot transfer job in current status

---

### Leave Management

#### 42. List Leave Requests
**GET** `/staff/leave-requests`

List staff's leave requests.

**Response (200):**
```json
[
  {
    "id": "leave_789ghi",
    "start_date": "2025-12-25",
    "end_date": "2025-12-27",
    "reason": "Family event",
    "status": "pending",
    "reviewed_at": null,
    "review_notes": ""
  }
]
```

---

#### 43. Create Leave Request
**POST** `/staff/leave-requests`

Create new leave request.

**Request:**
```json
{
  "start_date": "2025-12-25",
  "end_date": "2025-12-27",
  "reason": "Family event"
}
```

**Response (201):**
```json
{
  "id": "leave_789ghi",
  "start_date": "2025-12-25",
  "end_date": "2025-12-27",
  "reason": "Family event",
  "status": "pending",
  "reviewed_at": null,
  "review_notes": ""
}
```

**Errors:**
- `400`: End date must be after start date

---

#### 44. Cancel Leave Request
**DELETE** `/staff/leave-requests/{leave_id}`

Cancel pending leave request.

**Path Parameters:**
- `leave_id`: Leave request UUID

**Response (200):**
```json
{
  "message": "Leave request cancelled"
}
```

**Errors:**
- `404`: Leave request not found
- `400`: Can only cancel pending requests

---

### Job Swap Requests

#### 45. List Received Swaps
**GET** `/staff/swap-requests/received`

List swap requests received from other staff.

**Response (200):**
```json
[
  {
    "id": "swap_123abc",
    "requesting_staff_name": "Trần Văn B",
    "target_staff_name": "Nguyễn Văn A",
    "job_id": "job_456def",
    "job_date": "2025-12-25",
    "reason": "Scheduling conflict",
    "status": "pending"
  }
]
```

---

#### 46. List Sent Swaps
**GET** `/staff/swap-requests/sent`

List swap requests sent by this staff.

**Response (200):**
```json
[
  {
    "id": "swap_123abc",
    "requesting_staff_name": "Nguyễn Văn A",
    "target_staff_name": "Trần Văn B",
    "job_id": "job_456def",
    "job_date": "2025-12-25",
    "reason": "Scheduling conflict",
    "status": "pending"
  }
]
```

---

#### 47. Accept Swap Request
**POST** `/staff/swap-requests/{swap_id}/accept`

Accept swap request (transfers job to you).

**Path Parameters:**
- `swap_id`: Swap request UUID

**Response (200):**
```json
{
  "message": "Swap accepted, job transferred to you"
}
```

**Errors:**
- `404`: Swap request not found
- `400`: Swap request already processed

---

#### 48. Reject Swap Request
**POST** `/staff/swap-requests/{swap_id}/reject`

Reject swap request.

**Path Parameters:**
- `swap_id`: Swap request UUID

**Response (200):**
```json
{
  "message": "Swap rejected"
}
```

**Errors:**
- `404`: Swap request not found

---

### Salary

#### 49. Get Salary Report
**GET** `/staff/salary/{year}/{month}`

Get monthly salary report for completed jobs.

**Path Parameters:**
- `year`: e.g., `2025`
- `month`: `1-12`

**Response (200):**
```json
{
  "month": 12,
  "year": 2025,
  "completed_jobs": 22,
  "total_base_payment": "33000.00",
  "total_bonus_payment": "12000.00",
  "total_earnings": "45000.00"
}
```

---

## Customer Endpoints

Customer endpoints require `customer` role. Customers access only their own data.

### Profile & Catalog

#### 50. Get Customer Profile
**GET** `/customer/profile`

Get authenticated customer profile.

**Response (200):**
```json
{
  "phone": "0901234567",
  "default_address": "123 Nguyễn Hue",
  "district": "District 1",
  "city": "Ho Chi Minh"
}
```

---

#### 51. Update Customer Profile
**PATCH** `/customer/profile`

Update customer profile (all fields optional).

**Request:**
```json
{
  "default_address": "456 Đại Lộ Thống Nhất",
  "district": "District 3",
  "city": "Ho Chi Minh"
}
```

**Response (200):**
```json
{
  "phone": "0901234567",
  "default_address": "456 Đại Lộ Thống Nhất",
  "district": "District 3",
  "city": "Ho Chi Minh"
}
```

---

#### 52. List Products (Public)
**GET** `/customer/products`

List product catalog. Paginated. No authentication required.

**Query Parameters:**
- `category` (optional): e.g., `air_conditioner`
- `brand` (optional): e.g., `Daikin`

**Response (200):**
```json
[
  {
    "id": "product_123abc",
    "name": "Daikin FTK60EXV1V",
    "category": "air_conditioner",
    "brand": "Daikin",
    "price": "8500.00",
    "warranty_months": 24
  }
]
```

---

#### 53. List Services (Public)
**GET** `/customer/services`

List service catalog. Paginated. No authentication required.

**Query Parameters:**
- `service_type` (optional): `installation`, `maintenance`, `repair`

**Response (200):**
```json
[
  {
    "id": "service_123abc",
    "name": "AC Installation",
    "service_type": "installation",
    "base_price": "1500.00",
    "estimated_duration_mins": 120
  }
]
```

---

### Orders

#### 54. Create Order
**POST** `/customer/orders`

Create service request / product order.

**Request:**
```json
{
  "items": [
    {
      "product_id": "product_123abc",
      "quantity": 1,
      "notes": ""
    },
    {
      "service_id": "service_456def",
      "quantity": 1,
      "notes": "Customer available morning"
    }
  ],
  "address": {
    "address": "123 Nguyễn Hue",
    "district": "District 1",
    "city": "Ho Chi Minh",
    "contact_phone": "0912345678"
  },
  "preferred_date": "2025-12-25",
  "preferred_time_slot": "Morning",
  "notes": "Customer prefers morning time"
}
```

**Response (201):**
```json
{
  "id": "order_456def",
  "order_number": "ORD-2025-001",
  "status": "pending",
  "payment_status": "unpaid",
  "address": "123 Nguyễn Hue",
  "district": "District 1",
  "city": "Ho Chi Minh",
  "contact_phone": "0912345678",
  "preferred_date": "2025-12-25",
  "preferred_time_slot": "Morning",
  "scheduled_date": null,
  "subtotal": "8500.00",
  "total": "10000.00",
  "items": [
    {
      "id": "item_123",
      "product_name": "Daikin FTK60EXV1V",
      "service_name": null,
      "quantity": 1,
      "unit_price": "8500.00",
      "total_price": "8500.00"
    }
  ],
  "created_at": "2025-12-22T10:30:00Z"
}
```

**Errors:**
- `400`: Product or service not found
- `400`: Invalid item quantity

---

#### 55. List Orders
**GET** `/customer/orders`

List customer's orders. Paginated.

**Query Parameters:**
- `status` (optional): `pending`, `confirmed`, `scheduled`, `completed`, `cancelled`

**Response (200):**
```json
[
  {
    "id": "order_456def",
    "order_number": "ORD-2025-001",
    "status": "pending",
    "payment_status": "unpaid",
    "total": "10000.00",
    "created_at": "2025-12-22T10:30:00Z"
  }
]
```

---

#### 56. Get Order Details
**GET** `/customer/orders/{order_id}`

Get complete order details with items.

**Path Parameters:**
- `order_id`: Order UUID

**Response (200):**
```json
{
  "id": "order_456def",
  "order_number": "ORD-2025-001",
  "status": "pending",
  "payment_status": "unpaid",
  "address": "123 Nguyễn Hue",
  "district": "District 1",
  "city": "Ho Chi Minh",
  "contact_phone": "0912345678",
  "preferred_date": "2025-12-25",
  "preferred_time_slot": "Morning",
  "scheduled_date": null,
  "subtotal": "8500.00",
  "total": "10000.00",
  "items": [
    {
      "id": "item_123",
      "product_name": "Daikin FTK60EXV1V",
      "service_name": null,
      "quantity": 1,
      "unit_price": "8500.00",
      "total_price": "8500.00"
    }
  ],
  "created_at": "2025-12-22T10:30:00Z"
}
```

**Errors:**
- `404`: Order not found or not customer's order

---

#### 57. Cancel Order
**POST** `/customer/orders/{order_id}/cancel`

Cancel pending or confirmed order.

**Path Parameters:**
- `order_id`: Order UUID

**Response (200):**
```json
{
  "message": "Order cancelled successfully"
}
```

**Errors:**
- `404`: Order not found
- `400`: Cannot cancel order in current status

---

### Warranties

#### 58. List Warranties
**GET** `/customer/warranties`

List customer's warranties.

**Query Parameters:**
- `active_only` (optional, default=true): `true|false`

**Response (200):**
```json
[
  {
    "id": "warranty_123abc",
    "product_name": "Daikin FTK60EXV1V",
    "service_name": null,
    "serial_number": "SN-12345678",
    "purchase_date": "2025-12-22",
    "expiry_date": "2027-12-22",
    "is_active": true
  }
]
```

---

## Payment Endpoints

Payment endpoints require `customer` role for order-specific operations. Webhook is public.

#### 59. Create Payment
**POST** `/payment/create`

Create payment and generate Sepay VietQR code.

**Request:**
```json
{
  "order_id": "order_456def",
  "method": "vietqr"
}
```

**Response (201):**
```json
{
  "id": "payment_123abc",
  "order_id": "order_456def",
  "amount": "10000.00",
  "method": "vietqr",
  "status": "pending",
  "transaction_id": "txn_123abc",
  "qr_code_url": "https://sepay.vn/qr/...",
  "created_at": "2025-12-22T10:30:00Z"
}
```

**Errors:**
- `404`: Order not found
- `400`: Order already paid
- `400`: Failed to generate QR code

---

#### 60. Get Payment Status
**GET** `/payment/{payment_id}/status`

Check payment status.

**Path Parameters:**
- `payment_id`: Payment UUID

**Response (200):**
```json
{
  "id": "payment_123abc",
  "status": "pending",
  "transaction_id": "txn_123abc",
  "webhook_received_at": null
}
```

**Errors:**
- `404`: Payment not found

---

#### 61. Sepay Webhook
**POST** `/payment/webhook/sepay`

Handle Sepay payment webhook. Verifies signature and updates payment status.

**Authentication:** None (public - webhook signature verification)

**Headers:**
```
X-Sepay-Signature: {signature}
```

**Payload:**
```json
{
  "transaction_id": "txn_123abc",
  "amount": 10000,
  "status": "success",
  "reference": "ORD-2025-001",
  "timestamp": "2025-12-22T10:35:00Z"
}
```

**Response (200):**
```json
{
  "status": "ok"
}
```

**Responses:**
- `200`: Webhook processed successfully
- `{"status": "error"}`: Invalid signature or payload

---

## Common Schemas

### Pagination

List endpoints support cursor-based pagination:

**Query Parameters:**
- `limit` (optional, default=20): Items per page
- `offset` (optional, default=0): Start position

**Response Header:**
```
X-Total-Count: {total_records}
```

---

### Date Formats

| Field | Format | Example |
|-------|--------|---------|
| Date | YYYY-MM-DD | 2025-12-25 |
| Time | HH:MM:SS | 09:00:00 |
| Datetime | ISO 8601 | 2025-12-22T10:30:00Z |

---

### Decimal/Currency Format

Always use strings to prevent floating-point errors:

```json
{
  "amount": "1500.50",
  "base_payment": "2000.00",
  "earnings": "45000.00"
}
```

---

### Error Response

All errors follow standard format:

```json
{
  "error": "User-facing error message",
  "detail": "Additional technical details (optional)"
}
```

---

## Error Handling

### HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| `200` | Success | GET request completed |
| `201` | Created | Resource created (POST/PUT) |
| `400` | Bad Request | Invalid input or validation failure |
| `401` | Unauthorized | Missing or invalid token |
| `403` | Forbidden | Insufficient permissions |
| `404` | Not Found | Resource doesn't exist |
| `429` | Too Many Requests | Rate limit exceeded |
| `500` | Server Error | Unexpected error |

### Common Error Scenarios

**Invalid Token:**
```json
{
  "error": "Not authenticated",
  "detail": "Missing or invalid JWT token"
}
```

**Insufficient Permissions:**
```json
{
  "error": "Permission denied",
  "detail": "Only admin users can access this endpoint"
}
```

**Validation Error:**
```json
{
  "error": "Invalid request",
  "detail": "Field 'phone' must match format +84xxxxxxxxx"
}
```

**Rate Limited:**
```json
{
  "error": "Rate limit exceeded",
  "detail": "Max 60 requests per minute"
}
```

---

## Pagination

### Standard Pagination Pattern

All list endpoints support pagination:

```
GET /api/v1/admin/jobs?limit=20&offset=40
```

**Response:**
```json
[
  { /* item 1 */ },
  { /* item 2 */ },
  ...
]
```

**Pagination Info (in headers):**
```
X-Total-Count: 153
```

**Calculating:**
- **Total Pages:** `Math.ceil(total_count / limit)`
- **Current Page:** `offset / limit + 1`
- **Has Next:** `offset + limit < total_count`

---

## Rate Limiting

Some endpoints have rate limits:

| Endpoint | Limit | Window |
|----------|-------|--------|
| `/admin/dashboard/stats` | 60 requests | 60 seconds |
| `/auth/otp/send` | 3 requests | Per phone, 10 minutes |

**Headers in Response:**
```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1640161200
```

---

## Testing Endpoints

### Mock OTP for Development

In development mode, mock OTP service returns fixed code: **`123456`**

Use any phone number in format:
- `0901234567`
- `+84901234567`
- `84901234567`

**Example:**
```bash
curl -X POST http://localhost:8000/api/v1/auth/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phone": "0901234567"}'

# Returns:
# {
#   "message": "OTP sent successfully",
#   "request_id": "req_123abc"
# }

# Then verify with:
curl -X POST http://localhost:8000/api/v1/auth/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"phone": "0901234567", "code": "123456"}'
```

---

## API Versioning

Current API version: **v1**

Base URL: `http://localhost:8000/api/v1`

Future versions will use `/api/v2`, etc.

---

## Support & Documentation

- **Swagger UI:** `http://localhost:8000/api/v1/docs`
- **OpenAPI JSON:** `http://localhost:8000/api/v1/openapi.json`
- **GitHub Issues:** Report bugs and request features
- **Documentation:** See `/docs` folder for guides

---

**Legend:**
- ✨ = New endpoint (Phase 1)
- Authentication Required = Specified per endpoint
- Paginated = Supports limit/offset pagination
- Rate Limited = Subject to rate limits
