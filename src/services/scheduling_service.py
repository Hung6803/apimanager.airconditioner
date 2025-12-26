"""
Scheduling service for semi-automatic job assignment.

Staff skill matching:
- Service.skills (M2M) -> Skill names
- StaffProfile.skills (JSON) -> Skill names
- Matching is done by comparing skill names (case-insensitive)
"""
from dataclasses import dataclass
from datetime import date
from apps.users.models import User, UserRole
from apps.scheduling.models import Job, LeaveRequest, LeaveRequestStatus, JobStatus


@dataclass
class StaffSuggestion:
    """Staff suggestion with scoring breakdown."""
    staff_id: str
    staff_name: str
    score: float
    reasons: list[str]
    warnings: list[str]


class SchedulingService:
    """Semi-automatic scheduling with weighted scoring algorithm."""

    # Scoring weights (total = 100)
    WEIGHTS = {
        "skill_match": 30,
        "location_proximity": 25,
        "workload_balance": 20,
        "availability": 15,
        "experience": 10,
    }

    @classmethod
    def get_staff_suggestions(
        cls,
        target_date: date,
        required_skills: list[str],
        district: str,
        limit: int = 5,
    ) -> list[StaffSuggestion]:
        """
        Get ranked staff suggestions for a job.

        Algorithm:
        1. Filter - Get eligible staff (not on leave, active)
        2. Score - Calculate weighted score for each candidate
        3. Rank - Return top N sorted by score

        Args:
            target_date: Date of the job
            required_skills: Required skill names from Service.skills
            district: Customer district for proximity scoring
            limit: Max number of suggestions to return

        Returns:
            List of StaffSuggestion ordered by score (highest first)
        """
        # Step 1: Filter - Get eligible staff
        staff_qs = User.objects.filter(
            role=UserRole.STAFF,
            is_active=True,
            staff_profile__is_available=True,
        ).select_related("staff_profile")

        # Exclude staff on leave
        on_leave = LeaveRequest.objects.filter(
            status=LeaveRequestStatus.APPROVED,
            start_date__lte=target_date,
            end_date__gte=target_date,
        ).values_list("staff_id", flat=True)
        staff_qs = staff_qs.exclude(id__in=on_leave)

        # Step 2: Score each candidate
        suggestions = []
        for staff in staff_qs:
            score, reasons, warnings = cls._score_staff(
                staff, target_date, required_skills, district
            )
            if score > 0:
                suggestions.append(
                    StaffSuggestion(
                        staff_id=str(staff.id),
                        staff_name=staff.get_full_name() or staff.username,
                        score=round(score, 2),
                        reasons=reasons,
                        warnings=warnings,
                    )
                )

        # Step 3: Rank and return top N
        suggestions.sort(key=lambda x: x.score, reverse=True)
        return suggestions[:limit]

    @classmethod
    def _score_staff(
        cls,
        staff: User,
        target_date: date,
        required_skills: list[str],
        district: str,
    ) -> tuple[float, list[str], list[str]]:
        """
        Calculate weighted score for a staff member.

        Args:
            staff: Staff user to score
            target_date: Date of the job
            required_skills: List of skill names required for the job
            district: Customer district for proximity scoring

        Returns:
            Tuple of (score, reasons, warnings)
        """
        score = 0.0
        reasons = []
        warnings = []
        profile = staff.staff_profile

        # Normalize skill names for comparison (case-insensitive)
        staff_skills_lower = {s.lower() for s in profile.skills}
        required_skills_lower = {s.lower() for s in required_skills} if required_skills else set()

        # Skill match (0-30 points) - HARD CONSTRAINT
        if required_skills_lower:
            matching_skills = staff_skills_lower & required_skills_lower
            if matching_skills:
                skill_score = (len(matching_skills) / len(required_skills_lower)) * cls.WEIGHTS["skill_match"]
                score += skill_score
                # Display original case from staff skills
                display_skills = [s for s in profile.skills if s.lower() in matching_skills]
                reasons.append(f"Skills: {', '.join(display_skills)}")
            else:
                warnings.append("No matching skills")
                return 0, reasons, warnings  # Hard constraint failed

        # Workload balance (0-20 points) - HARD CONSTRAINT
        daily_jobs = Job.objects.filter(
            assigned_staff=staff,
            scheduled_date=target_date,
            status__in=[JobStatus.PENDING, JobStatus.ASSIGNED, JobStatus.ACCEPTED, JobStatus.IN_PROGRESS],
        ).count()
        remaining_capacity = profile.max_daily_jobs - daily_jobs

        if remaining_capacity <= 0:
            warnings.append("At max daily capacity")
            return 0, reasons, warnings  # Hard constraint failed

        workload_score = (remaining_capacity / profile.max_daily_jobs) * cls.WEIGHTS["workload_balance"]
        score += workload_score
        reasons.append(f"{remaining_capacity} slots available")

        # Availability bonus (15 points if fully available)
        if daily_jobs == 0:
            score += cls.WEIGHTS["availability"]
            reasons.append("Fully available")

        # Experience bonus (up to 10 points based on certifications)
        cert_count = len(profile.certifications)
        exp_score = min(cert_count * 2, cls.WEIGHTS["experience"])
        score += exp_score
        if cert_count > 0:
            reasons.append(f"{cert_count} certifications")

        return score, reasons, warnings

    @classmethod
    def auto_assign_jobs(cls, jobs: list[Job]) -> dict:
        """
        Multi-pass assignment for multiple unassigned jobs.

        Args:
            jobs: List of Job instances to assign

        Returns:
            Dict with "assigned" and "unassigned" lists
        """
        assigned = []
        unassigned = []

        # Sort jobs by priority (earlier date/time first)
        jobs = sorted(jobs, key=lambda j: (j.scheduled_date, j.scheduled_time))

        for job in jobs:
            # Get required skills from service's M2M skill relationship
            required_skills = []
            for item in job.order.items.all():
                if item.service:
                    # Get skill names from Service.skills M2M
                    skill_names = list(
                        item.service.skills.filter(is_active=True).values_list("name", flat=True)
                    )
                    required_skills.extend(skill_names)
            # Remove duplicates
            required_skills = list(set(required_skills))

            suggestions = cls.get_staff_suggestions(
                target_date=job.scheduled_date,
                required_skills=required_skills,
                district=job.order.district,
                limit=1,
            )

            if suggestions:
                best = suggestions[0]
                job.assigned_staff_id = best.staff_id
                job.status = JobStatus.ASSIGNED
                job.save()
                assigned.append({
                    "job_id": str(job.id),
                    "staff_id": best.staff_id,
                    "staff_name": best.staff_name,
                })
            else:
                unassigned.append({
                    "job_id": str(job.id),
                    "reason": "No available staff with matching skills",
                })

        return {"assigned": assigned, "unassigned": unassigned}
