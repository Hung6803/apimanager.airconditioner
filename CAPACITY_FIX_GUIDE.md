# Quick Fix Guide: Job Status Capacity Calculation

**Issue:** Test `test_excludes_staff_at_max_capacity` fails because PENDING jobs aren't counted in capacity calculation.

**Root Cause:** When job default status changed from `ASSIGNED` to `PENDING`, the capacity filter wasn't updated to include `PENDING` status.

---

## The Fix (1 line change)

**File:** `src/services/scheduling_service.py`

**Line 144** - Add `JobStatus.PENDING` to the status filter:

### Before:
```python
status__in=[JobStatus.ASSIGNED, JobStatus.ACCEPTED, JobStatus.IN_PROGRESS],
```

### After:
```python
status__in=[JobStatus.PENDING, JobStatus.ASSIGNED, JobStatus.ACCEPTED, JobStatus.IN_PROGRESS],
```

---

## Complete Context (lines 140-155)

```python
# Workload balance (0-20 points) - HARD CONSTRAINT
daily_jobs = Job.objects.filter(
    assigned_staff=staff,
    scheduled_date=target_date,
    status__in=[JobStatus.PENDING, JobStatus.ASSIGNED, JobStatus.ACCEPTED, JobStatus.IN_PROGRESS],  # ← ADD JobStatus.PENDING here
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
```

---

## Verification

### Run the failing test:
```bash
cd src && python -m pytest tests/test_services/test_scheduling_service.py::TestSchedulingService::test_excludes_staff_at_max_capacity -v
```

### Expected result after fix:
```
PASSED src/tests/test_services/test_scheduling_service.py::TestSchedulingService::test_excludes_staff_at_max_capacity
```

### Run all scheduling service tests:
```bash
cd src && python -m pytest tests/test_services/test_scheduling_service.py -v
```

### Expected result:
```
13 passed
```

### Run full backend test suite:
```bash
cd src && python -m pytest tests/ -v
```

### Expected result:
```
116 passed
```

---

## Why This Fixes It

1. **Old behavior:** Jobs created with `ASSIGNED` status → counted in capacity
2. **New behavior:** Jobs created with `PENDING` status → NOT counted in capacity (BUG)
3. **Fix:** Include `PENDING` in capacity filter so all assigned jobs are counted

**Job Status Meanings:**
- `PENDING` = Assigned to staff but not yet accepted
- `ASSIGNED` = Legacy/intermediate status
- `ACCEPTED` = Staff accepted the job
- `IN_PROGRESS` = Staff started working on job
- `COMPLETED` = Job finished

All statuses except `COMPLETED`, `CANCELLED`, `TRANSFERRED` represent active/pending work that consumes capacity.

---

## Related Files (For Reference)

- **Model:** `src/apps/scheduling/models.py` (JobStatus enum - already updated ✓)
- **Service:** `src/services/scheduling_service.py` (needs fix ⚠️)
- **Test:** `src/tests/test_services/test_scheduling_service.py` (test is correct ✓)

---

## Testing Notes

After applying fix:
1. Pending jobs will be counted toward capacity
2. Staff at max capacity will be excluded from suggestions
3. Test will pass: capacity constraint properly enforced
4. Auto-assignment will respect PENDING jobs

**No other code changes needed.** This is a one-line fix to align with the model changes.
