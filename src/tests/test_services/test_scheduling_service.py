"""
Tests for SchedulingService.
"""
import pytest
from datetime import date

from services.scheduling_service import SchedulingService
from apps.users.models import User, UserRole, StaffProfile
from apps.scheduling.models import Job, LeaveRequest, LeaveRequestStatus


@pytest.mark.django_db
class TestSchedulingService:
    """Tests for staff scheduling algorithm."""

    def test_get_staff_suggestions_returns_ranked_list(self, staff_user):
        """Staff with matching skills are returned."""
        suggestions = SchedulingService.get_staff_suggestions(
            target_date=date.today(),
            required_skills=["installation"],
            district="District 1",
        )
        assert len(suggestions) > 0
        assert suggestions[0].staff_id == str(staff_user.id)
        assert suggestions[0].score > 0

    def test_suggestions_include_reasons(self, staff_user):
        """Suggestions include scoring reasons."""
        suggestions = SchedulingService.get_staff_suggestions(
            target_date=date.today(),
            required_skills=["installation"],
            district="District 1",
        )
        assert len(suggestions) > 0
        assert len(suggestions[0].reasons) > 0

    def test_excludes_staff_without_matching_skills(self, db):
        """Staff without required skills are excluded."""
        user = User.objects.create_user(username="noskill", role=UserRole.STAFF)
        StaffProfile.objects.create(user=user, employee_code="E002", skills=["maintenance"])

        suggestions = SchedulingService.get_staff_suggestions(
            target_date=date.today(),
            required_skills=["installation"],
            district="District 1",
        )
        staff_ids = [s.staff_id for s in suggestions]
        assert str(user.id) not in staff_ids

    def test_excludes_staff_at_max_capacity(self, staff_user, sample_order):
        """Staff at max daily jobs are excluded."""
        profile = staff_user.staff_profile
        profile.max_daily_jobs = 1
        profile.save()

        # Create job at capacity
        Job.objects.create(
            order=sample_order,
            assigned_staff=staff_user,
            scheduled_date=date.today(),
            scheduled_time="09:00",
        )

        suggestions = SchedulingService.get_staff_suggestions(
            target_date=date.today(),
            required_skills=["installation"],
            district="District 1",
        )
        staff_ids = [s.staff_id for s in suggestions]
        assert str(staff_user.id) not in staff_ids

    def test_excludes_staff_on_leave(self, staff_user):
        """Staff on approved leave are excluded."""
        LeaveRequest.objects.create(
            staff=staff_user,
            start_date=date.today(),
            end_date=date.today(),
            reason="Vacation",
            status=LeaveRequestStatus.APPROVED,
        )

        suggestions = SchedulingService.get_staff_suggestions(
            target_date=date.today(),
            required_skills=["installation"],
            district="District 1",
        )
        staff_ids = [s.staff_id for s in suggestions]
        assert str(staff_user.id) not in staff_ids

    def test_limit_parameter(self, db):
        """Limit parameter controls max results."""
        # Create multiple staff
        for i in range(5):
            user = User.objects.create_user(username=f"staff{i}", role=UserRole.STAFF)
            StaffProfile.objects.create(
                user=user,
                employee_code=f"E{i:03d}",
                skills=["installation"],
            )

        suggestions = SchedulingService.get_staff_suggestions(
            target_date=date.today(),
            required_skills=["installation"],
            district="District 1",
            limit=3,
        )
        assert len(suggestions) <= 3


@pytest.mark.django_db
class TestAutoAssignJobs:
    """Tests for auto-assign functionality."""

    def test_auto_assign_assigns_to_best_staff(self, staff_user, sample_order):
        """Auto-assign picks best available staff."""
        job = Job.objects.create(
            order=sample_order,
            scheduled_date=date.today(),
            scheduled_time="10:00",
        )

        result = SchedulingService.auto_assign_jobs([job])

        assert len(result["assigned"]) == 1
        assert result["assigned"][0]["staff_id"] == str(staff_user.id)
        job.refresh_from_db()
        assert job.assigned_staff == staff_user

    def test_auto_assign_returns_unassigned_when_no_match(self, sample_order):
        """Jobs with no matching staff are returned as unassigned."""
        job = Job.objects.create(
            order=sample_order,
            scheduled_date=date.today(),
            scheduled_time="10:00",
        )

        result = SchedulingService.auto_assign_jobs([job])

        # No staff available, should be unassigned
        assert len(result["unassigned"]) == 1
