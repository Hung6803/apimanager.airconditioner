"""
Tests for staff API endpoints.
"""
import pytest
import json
from datetime import date, time, timedelta
from decimal import Decimal
from django.utils import timezone
from apps.users.models import User, UserRole, StaffProfile
from apps.orders.models import Order, OrderStatus
from apps.scheduling.models import (
    Job,
    JobStatus,
    LeaveRequest,
    LeaveRequestStatus,
    JobSwapRequest,
    SwapRequestStatus,
)


@pytest.fixture
def staff_user(db):
    """Create a staff user for testing."""
    user = User.objects.create_user(
        username="staff1",
        password="testpass123",
        role=UserRole.STAFF,
        first_name="John",
        last_name="Doe",
    )
    StaffProfile.objects.create(
        user=user,
        employee_code="EMP001",
        skills=["installation", "repair"],
        is_available=True,
        max_daily_jobs=4,
    )
    return user


@pytest.fixture
def staff_user2(db):
    """Create a second staff user for swap tests."""
    user = User.objects.create_user(
        username="staff2",
        password="testpass123",
        role=UserRole.STAFF,
        first_name="Jane",
        last_name="Smith",
    )
    StaffProfile.objects.create(
        user=user,
        employee_code="EMP002",
        skills=["maintenance"],
        is_available=True,
    )
    return user


@pytest.fixture
def staff_headers(staff_user):
    """Return authorization headers for staff."""
    from ninja_jwt.tokens import RefreshToken
    refresh = RefreshToken.for_user(staff_user)
    return {"HTTP_AUTHORIZATION": f"Bearer {refresh.access_token}"}


@pytest.fixture
def staff2_headers(staff_user2):
    """Return authorization headers for second staff."""
    from ninja_jwt.tokens import RefreshToken
    refresh = RefreshToken.for_user(staff_user2)
    return {"HTTP_AUTHORIZATION": f"Bearer {refresh.access_token}"}


@pytest.fixture
def customer_user(db):
    """Create a customer user for orders."""
    return User.objects.create_user(
        username="customer1",
        password="testpass123",
        role=UserRole.CUSTOMER,
        phone="0901234567",
    )


@pytest.fixture
def sample_order(customer_user):
    """Create a sample order."""
    return Order.objects.create(
        customer=customer_user,
        order_number="ORD-TEST001",
        address="123 Test Street",
        district="District 1",
        city="Ho Chi Minh",
        contact_phone="0901234567",
        total=500000,
    )


@pytest.fixture
def sample_job(sample_order, staff_user):
    """Create a sample job assigned to staff."""
    return Job.objects.create(
        order=sample_order,
        assigned_staff=staff_user,
        status=JobStatus.ASSIGNED,
        scheduled_date=date.today() + timedelta(days=1),
        scheduled_time=time(9, 0),
        estimated_duration_mins=60,
        base_payment=200000,
    )


@pytest.mark.django_db
class TestStaffProfile:
    """Test staff profile endpoint."""

    def test_get_profile(self, api_client, staff_headers, staff_user):
        """Get staff profile."""
        response = api_client.get("/api/v1/staff/profile", **staff_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["employee_code"] == "EMP001"
        assert data["name"] == "John Doe"
        assert "installation" in data["skills"]

    def test_profile_requires_auth(self, api_client):
        """Profile requires authentication."""
        response = api_client.get("/api/v1/staff/profile")
        assert response.status_code == 401


@pytest.mark.django_db
class TestStaffJobs:
    """Test staff job endpoints."""

    def test_list_jobs(self, api_client, staff_headers, sample_job):
        """List assigned jobs."""
        response = api_client.get("/api/v1/staff/jobs", **staff_headers)
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert len(data["items"]) >= 1

    def test_list_jobs_filter_status(self, api_client, staff_headers, sample_job):
        """Filter jobs by status."""
        response = api_client.get(
            "/api/v1/staff/jobs?status=assigned", **staff_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert len(data["items"]) >= 1

    def test_get_job_detail(self, api_client, staff_headers, sample_job):
        """Get job details."""
        response = api_client.get(
            f"/api/v1/staff/jobs/{sample_job.id}", **staff_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert data["order_number"] == "ORD-TEST001"
        assert data["status"] == "assigned"

    def test_accept_job(self, api_client, staff_headers, sample_job):
        """Accept an assigned job."""
        response = api_client.post(
            f"/api/v1/staff/jobs/{sample_job.id}/accept", **staff_headers
        )
        assert response.status_code == 200
        sample_job.refresh_from_db()
        assert sample_job.status == JobStatus.ACCEPTED

    def test_start_job(self, api_client, staff_headers, sample_job):
        """Start an accepted job."""
        sample_job.status = JobStatus.ACCEPTED
        sample_job.save()
        response = api_client.post(
            f"/api/v1/staff/jobs/{sample_job.id}/start", **staff_headers
        )
        assert response.status_code == 200
        sample_job.refresh_from_db()
        assert sample_job.status == JobStatus.IN_PROGRESS
        assert sample_job.started_at is not None

    def test_complete_job(self, api_client, staff_headers, sample_job):
        """Complete a job in progress."""
        sample_job.status = JobStatus.IN_PROGRESS
        sample_job.started_at = timezone.now()
        sample_job.save()
        payload = {"completion_notes": "Job completed successfully"}
        response = api_client.post(
            f"/api/v1/staff/jobs/{sample_job.id}/complete",
            data=json.dumps(payload),
            content_type="application/json",
            **staff_headers,
        )
        assert response.status_code == 200
        sample_job.refresh_from_db()
        assert sample_job.status == JobStatus.COMPLETED
        assert sample_job.completed_at is not None

    def test_cannot_start_unaccepted_job(self, api_client, staff_headers, sample_job):
        """Cannot start a job that hasn't been accepted."""
        response = api_client.post(
            f"/api/v1/staff/jobs/{sample_job.id}/start", **staff_headers
        )
        assert response.status_code == 400

    def test_request_transfer(self, api_client, staff_headers, sample_job, staff_user2):
        """Request to transfer job to another staff."""
        payload = {
            "target_staff_id": str(staff_user2.id),
            "reason": "Personal conflict",
        }
        response = api_client.post(
            f"/api/v1/staff/jobs/{sample_job.id}/transfer",
            data=json.dumps(payload),
            content_type="application/json",
            **staff_headers,
        )
        assert response.status_code == 200
        assert JobSwapRequest.objects.filter(job=sample_job).exists()


@pytest.mark.django_db
class TestLeaveRequests:
    """Test leave request endpoints."""

    def test_create_leave_request(self, api_client, staff_headers):
        """Create a leave request."""
        payload = {
            "start_date": str(date.today() + timedelta(days=7)),
            "end_date": str(date.today() + timedelta(days=10)),
            "reason": "Family vacation",
        }
        response = api_client.post(
            "/api/v1/staff/leave-requests",
            data=json.dumps(payload),
            content_type="application/json",
            **staff_headers,
        )
        assert response.status_code == 201
        data = response.json()
        assert data["status"] == "pending"

    def test_list_leave_requests(self, api_client, staff_headers, staff_user):
        """List leave requests."""
        LeaveRequest.objects.create(
            staff=staff_user,
            start_date=date.today() + timedelta(days=7),
            end_date=date.today() + timedelta(days=10),
            reason="Test leave",
        )
        response = api_client.get("/api/v1/staff/leave-requests", **staff_headers)
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 1

    def test_cancel_leave_request(self, api_client, staff_headers, staff_user):
        """Cancel a pending leave request."""
        leave = LeaveRequest.objects.create(
            staff=staff_user,
            start_date=date.today() + timedelta(days=7),
            end_date=date.today() + timedelta(days=10),
            reason="Test leave",
        )
        response = api_client.delete(
            f"/api/v1/staff/leave-requests/{leave.id}", **staff_headers
        )
        assert response.status_code == 200
        leave.refresh_from_db()
        assert leave.status == LeaveRequestStatus.CANCELLED

    def test_invalid_date_range(self, api_client, staff_headers):
        """Reject leave request with end date before start date."""
        payload = {
            "start_date": str(date.today() + timedelta(days=10)),
            "end_date": str(date.today() + timedelta(days=7)),
            "reason": "Invalid dates",
        }
        response = api_client.post(
            "/api/v1/staff/leave-requests",
            data=json.dumps(payload),
            content_type="application/json",
            **staff_headers,
        )
        assert response.status_code == 400


@pytest.mark.django_db
class TestSwapRequests:
    """Test swap request endpoints."""

    def test_list_received_swaps(
        self, api_client, staff2_headers, staff_user, staff_user2, sample_job
    ):
        """List received swap requests."""
        JobSwapRequest.objects.create(
            requesting_staff=staff_user,
            target_staff=staff_user2,
            job=sample_job,
            reason="Need help",
        )
        response = api_client.get(
            "/api/v1/staff/swap-requests/received", **staff2_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 1

    def test_accept_swap(
        self, api_client, staff2_headers, staff_user, staff_user2, sample_job
    ):
        """Accept a swap request."""
        swap = JobSwapRequest.objects.create(
            requesting_staff=staff_user,
            target_staff=staff_user2,
            job=sample_job,
            reason="Need help",
        )
        response = api_client.post(
            f"/api/v1/staff/swap-requests/{swap.id}/accept", **staff2_headers
        )
        assert response.status_code == 200
        sample_job.refresh_from_db()
        assert sample_job.assigned_staff == staff_user2

    def test_reject_swap(
        self, api_client, staff2_headers, staff_user, staff_user2, sample_job
    ):
        """Reject a swap request."""
        swap = JobSwapRequest.objects.create(
            requesting_staff=staff_user,
            target_staff=staff_user2,
            job=sample_job,
            reason="Need help",
        )
        response = api_client.post(
            f"/api/v1/staff/swap-requests/{swap.id}/reject", **staff2_headers
        )
        assert response.status_code == 200
        swap.refresh_from_db()
        assert swap.status == SwapRequestStatus.REJECTED


@pytest.mark.django_db
class TestSalaryReport:
    """Test salary report endpoint."""

    def test_salary_report(self, api_client, staff_headers, sample_job):
        """Get salary report for completed jobs."""
        sample_job.status = JobStatus.COMPLETED
        sample_job.completed_at = timezone.now()
        sample_job.base_payment = 200000
        sample_job.bonus_payment = 50000
        sample_job.save()

        year = timezone.now().year
        month = timezone.now().month
        response = api_client.get(
            f"/api/v1/staff/salary/{year}/{month}", **staff_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert data["completed_jobs"] == 1
        assert Decimal(data["total_base_payment"]) == 200000
        assert Decimal(data["total_bonus_payment"]) == 50000
        assert Decimal(data["total_earnings"]) == 250000
