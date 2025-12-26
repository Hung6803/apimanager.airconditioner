"""
Tests for Admin API endpoints.
"""
import pytest
import json
from datetime import date, timedelta

from apps.scheduling.models import Job, JobStatus, LeaveRequest, LeaveRequestStatus
from apps.users.models import User, UserRole, StaffProfile


@pytest.mark.django_db
class TestStaffSuggestions:
    """Tests for GET /admin/scheduling/suggestions."""

    def test_get_suggestions_requires_admin(self, api_client, auth_headers_staff):
        """Only admin can access suggestions."""
        response = api_client.get(
            "/api/v1/admin/scheduling/suggestions",
            {"target_date": str(date.today()), "service_types": "installation", "district": "D1"},
            **auth_headers_staff,
        )
        assert response.status_code == 401

    def test_get_suggestions_success(self, api_client, auth_headers_admin, staff_user):
        """Admin can get staff suggestions."""
        response = api_client.get(
            "/api/v1/admin/scheduling/suggestions",
            {"target_date": str(date.today()), "service_types": "installation", "district": "D1"},
            **auth_headers_admin,
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)


@pytest.mark.django_db
class TestJobManagement:
    """Tests for job CRUD endpoints."""

    def test_list_jobs(self, api_client, auth_headers_admin, sample_order, staff_user):
        """Admin can list all jobs."""
        Job.objects.create(
            order=sample_order,
            assigned_staff=staff_user,
            scheduled_date=date.today(),
            scheduled_time="10:00",
        )

        response = api_client.get("/api/v1/admin/jobs", **auth_headers_admin)
        assert response.status_code == 200
        data = response.json()
        assert "items" in data

    def test_create_job(self, api_client, auth_headers_admin, sample_order, staff_user):
        """Admin can create job from order with mandatory staff assignment."""
        response = api_client.post(
            "/api/v1/admin/jobs",
            data=json.dumps({
                "order_id": str(sample_order.id),
                "scheduled_date": str(date.today()),
                "scheduled_time": "10:00:00",
                "assigned_staff_id": str(staff_user.id),
                "estimated_duration_mins": 60,
                "base_payment": "200000",
            }),
            content_type="application/json",
            **auth_headers_admin,
        )
        assert response.status_code == 201
        data = response.json()
        assert "id" in data
        # Verify job was created with assignment
        job = Job.objects.get(id=data["id"])
        assert job.assigned_staff_id == staff_user.id
        assert job.status == "assigned"

    def test_assign_job(self, api_client, auth_headers_admin, sample_order, staff_user):
        """Admin can assign staff to job."""
        job = Job.objects.create(
            order=sample_order,
            scheduled_date=date.today(),
            scheduled_time="10:00",
        )

        response = api_client.post(
            f"/api/v1/admin/jobs/{job.id}/assign",
            data=json.dumps({"staff_id": str(staff_user.id)}),
            content_type="application/json",
            **auth_headers_admin,
        )
        assert response.status_code == 200

        job.refresh_from_db()
        assert job.assigned_staff == staff_user
        assert job.status == JobStatus.ASSIGNED

    def test_update_job(self, api_client, auth_headers_admin, sample_order):
        """Admin can update job details."""
        job = Job.objects.create(
            order=sample_order,
            scheduled_date=date.today(),
            scheduled_time="10:00",
            base_payment=100000,
        )

        response = api_client.patch(
            f"/api/v1/admin/jobs/{job.id}",
            data=json.dumps({"base_payment": "150000"}),
            content_type="application/json",
            **auth_headers_admin,
        )
        assert response.status_code == 200

        job.refresh_from_db()
        assert job.base_payment == 150000


@pytest.mark.django_db
class TestLeaveManagement:
    """Tests for leave request management."""

    def test_list_leave_requests(self, api_client, auth_headers_admin, staff_user):
        """Admin can list leave requests."""
        LeaveRequest.objects.create(
            staff=staff_user,
            start_date=date.today(),
            end_date=date.today() + timedelta(days=1),
            reason="Test",
        )

        response = api_client.get("/api/v1/admin/leave-requests", **auth_headers_admin)
        assert response.status_code == 200

    def test_approve_leave_request(self, api_client, auth_headers_admin, staff_user):
        """Admin can approve leave request."""
        leave = LeaveRequest.objects.create(
            staff=staff_user,
            start_date=date.today(),
            end_date=date.today() + timedelta(days=1),
            reason="Test",
        )

        response = api_client.post(
            f"/api/v1/admin/leave-requests/{leave.id}/review",
            data=json.dumps({"status": "approved", "review_notes": "Approved"}),
            content_type="application/json",
            **auth_headers_admin,
        )
        assert response.status_code == 200

        leave.refresh_from_db()
        assert leave.status == LeaveRequestStatus.APPROVED

    def test_reject_leave_request(self, api_client, auth_headers_admin, staff_user):
        """Admin can reject leave request."""
        leave = LeaveRequest.objects.create(
            staff=staff_user,
            start_date=date.today(),
            end_date=date.today() + timedelta(days=1),
            reason="Test",
        )

        response = api_client.post(
            f"/api/v1/admin/leave-requests/{leave.id}/review",
            data=json.dumps({"status": "rejected", "review_notes": "Busy period"}),
            content_type="application/json",
            **auth_headers_admin,
        )
        assert response.status_code == 200

        leave.refresh_from_db()
        assert leave.status == LeaveRequestStatus.REJECTED


@pytest.mark.django_db
class TestStaffManagement:
    """Tests for staff management endpoints."""

    def test_list_staff(self, api_client, auth_headers_admin, staff_user):
        """Admin can list staff members."""
        response = api_client.get("/api/v1/admin/staff", **auth_headers_admin)
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 0

    def test_create_staff(self, api_client, auth_headers_admin):
        """Admin can create new staff member."""
        response = api_client.post(
            "/api/v1/admin/staff",
            data=json.dumps({
                "username": "newstaff",
                "password": "securepass123",
                "first_name": "New",
                "last_name": "Staff",
                "phone": "0912345678",
                "employee_code": "EMP999",
                "skills": ["installation", "repair"],
                "max_daily_jobs": 5,
            }),
            content_type="application/json",
            **auth_headers_admin,
        )
        assert response.status_code == 201
        assert "id" in response.json()

        # Verify user created
        user = User.objects.get(username="newstaff")
        assert user.role == UserRole.STAFF
        assert user.staff_profile.employee_code == "EMP999"


@pytest.mark.django_db
class TestFinancialReports:
    """Tests for financial endpoints."""

    def test_get_financial_summary(self, api_client, auth_headers_admin):
        """Admin can get financial summary."""
        response = api_client.get(
            "/api/v1/admin/finance/summary",
            {"year": 2024, "month": 12},
            **auth_headers_admin,
        )
        assert response.status_code == 200
        data = response.json()
        assert "total_revenue" in data
        assert "total_staff_payments" in data

    def test_list_orders_finance(self, api_client, auth_headers_admin, sample_order):
        """Admin can list orders for finance review."""
        response = api_client.get(
            "/api/v1/admin/finance/orders",
            {"year": sample_order.created_at.year, "month": sample_order.created_at.month},
            **auth_headers_admin,
        )
        assert response.status_code == 200
