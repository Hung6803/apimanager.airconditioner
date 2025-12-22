# AC Management System - Code Standards

## Python Style

### Formatting
- **Black** for code formatting (line length: 88)
- **isort** for import sorting (Black-compatible profile)
- **flake8** for linting

### Type Hints
- Use type annotations for all function signatures
- Use `mypy` with django-stubs for type checking

```python
def get_user_by_phone(phone: str) -> User | None:
    return User.objects.filter(phone=phone).first()
```

## Django Conventions

### Models

```python
# Always inherit from base models
class MyModel(TimeStampedModel):
    # Fields
    name = models.CharField(max_length=100)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "My Model"
        verbose_name_plural = "My Models"

    def __str__(self) -> str:
        return self.name
```

### Soft Delete Pattern

```python
# Use SoftDeleteModel for entities needing soft delete
class Order(SoftDeleteModel):
    # objects manager filters deleted records
    # all_objects includes deleted records
    pass

# Query active records
Order.objects.all()  # Excludes deleted

# Query all records including deleted
Order.all_objects.all()  # Includes deleted
```

## Django Ninja Conventions

### API Routers

```python
from ninja import Router

router = Router()

@router.get("/items", response=list[ItemSchema])
def list_items(request):
    return Item.objects.all()
```

### Schemas

```python
from ninja import Schema

class ItemSchema(Schema):
    id: UUID
    name: str
    created_at: datetime

    class Config:
        from_attributes = True
```

### Authentication

```python
from ninja_jwt.authentication import JWTAuth

@router.get("/protected", auth=JWTAuth())
def protected_endpoint(request):
    return {"user": request.auth.id}
```

## Testing Standards

### Test Structure

```python
import pytest

@pytest.mark.django_db
class TestFeature:
    """Group related tests in classes."""

    def test_success_case(self, api_client):
        """Test the happy path."""
        response = api_client.get("/api/v1/endpoint")
        assert response.status_code == 200

    def test_error_case(self, api_client):
        """Test error handling."""
        response = api_client.get("/api/v1/invalid")
        assert response.status_code == 404
```

### Fixtures

```python
@pytest.fixture
def sample_user(db):
    return User.objects.create_user(
        username="test",
        password="test123",
        role=UserRole.CUSTOMER
    )
```

## API Design

### API Development Standards

**Last Updated:** 2025-12-22 (Phase 3: API Integration Fixes)

#### Endpoint Naming

**Conventions:**
- Use kebab-case for URLs: `/leave-requests` not `/leaveRequests`
- Use resource plurals: `/orders` not `/order`
- Use actions as verbs: `/accept`, `/assign`, `/review`
- Keep paths shallow: max 3 levels depth

**Examples:**
```python
# Good
@router.get("/staff/{staff_id}/jobs")
@router.post("/jobs/{job_id}/assign")
@router.get("/leave-requests")

# Bad
@router.get("/staffMembers/{id}/jobAssignments")
@router.post("/job/assignment/create")
@router.get("/leave_request_list")
```

#### HTTP Methods

**Standard usage:**
- `GET` - Retrieve resources (idempotent, no side effects)
- `POST` - Create resources or execute actions
- `PATCH` - Partial updates (preferred over PUT)
- `PUT` - Full replacement (use sparingly)
- `DELETE` - Soft delete (set is_active=False)

**Why PATCH over PUT:**
```python
# PATCH - Only send changed fields
@router.patch("/jobs/{job_id}")
def update_job(job_id: str, payload: JobUpdateSchema):
    # Updates only provided fields
    job.notes = payload.notes  # Other fields unchanged

# PUT - Must send all fields
@router.put("/jobs/{job_id}")  # Avoid unless necessary
def replace_job(job_id: str, payload: FullJobSchema):
    # Replaces entire resource
```

#### Response Format

**Success responses:**
```python
# 200 OK - Data retrieval
return 200, {"id": 1, "name": "John"}

# 201 Created - Resource creation
return 201, {"id": 123, "message": "Staff created"}

# 200 OK - Action completion
return 200, {"message": "Job assigned successfully"}
```

**Error responses:**
```python
# 400 Bad Request - Validation failed
return 400, {"error": "Phone number must be 10 digits"}

# 401 Unauthorized - Auth required
return 401, {"error": "Not authenticated"}

# 403 Forbidden - Insufficient permissions
return 403, {"error": "Admin access required"}

# 404 Not Found - Resource not found
return 404, {"error": "Staff member not found"}

# 422 Unprocessable Entity - Business rule violation
return 422, {"error": "Cannot delete staff with active jobs"}
```

#### Schema Design

**Response schemas:**
```python
class StaffDetailSchema(Schema):
    id: str
    username: str
    full_name: str

    @staticmethod
    def resolve_id(obj):
        return str(obj.id)  # Convert UUID to string

    @staticmethod
    def resolve_full_name(obj):
        return f"{obj.first_name} {obj.last_name}"
```

**Request schemas:**
```python
# For PATCH endpoints - all fields optional
class JobUpdateSchema(Schema):
    notes: Optional[str] = None
    scheduled_date: Optional[date] = None

# For POST endpoints - required fields explicit
class JobCreateSchema(Schema):
    order_id: str
    scheduled_date: date
    notes: Optional[str] = None
```

**Field validation:**
```python
class StaffCreateSchema(Schema):
    phone: str = Field(pattern=r'^0\d{9}$')
    max_daily_jobs: int = Field(ge=1, le=10)
    skills: list[str] = Field(min_items=1)
```

#### Authentication Patterns

**Permission classes:**
```python
from src.api.auth import AnyAuth, AdminAuth, StaffAuth, CustomerAuth

# Public endpoint
@router.get("/products", auth=None)

# Any authenticated user
@router.get("/auth/me", auth=AnyAuth())

# Admin only
@router.post("/admin/staff", auth=AdminAuth())

# Staff only
@router.get("/staff/jobs", auth=StaffAuth())

# Customer only
@router.post("/customer/orders", auth=CustomerAuth())
```

#### Error Handling

**Always return structured errors:**
```python
# Check prerequisites
if not job:
    return 404, {"error": "Job not found"}

# Validate business rules
if job.status == "completed":
    return 400, {"error": "Cannot modify completed job"}

# Check for conflicts
if active_jobs_count > 0:
    return 400, {"error": f"Cannot delete staff with {active_jobs_count} active jobs"}
```

**Use try-except for database operations:**
```python
try:
    staff = Staff.objects.get(id=staff_id, is_active=True)
except Staff.DoesNotExist:
    return 404, {"error": "Staff member not found"}
```

#### Mutation & Refetch Pattern

**Backend returns message only:**
```python
@router.post("/jobs/{job_id}/accept")
def accept_job(request, job_id: str):
    job = Job.objects.get(id=job_id)
    job.status = "accepted"
    job.save()
    return 200, {"message": "Job accepted"}
```

**Frontend refetches updated data:**
```typescript
// API client pattern
async acceptJob(id: number): Promise<Job> {
    await apiClient.post(`/staff/jobs/${id}/accept`);
    // Backend returns {message}, fetch updated job
    const { data } = await apiClient.get(`/staff/jobs/${id}`);
    return data;
}
```

**Why this pattern:**
- Backend consistency - all mutations return messages
- Frontend gets latest server state
- Avoids stale data issues
- No breaking changes to existing endpoints

#### Parameter Conversion Patterns

**Date range to year/month:**
```typescript
// Helper function
function getYearMonth(dateStr: string) {
    const date = new Date(dateStr);
    return {
        year: date.getFullYear(),
        month: date.getMonth() + 1
    };
}

// Usage in API client
async getFinancialSummary(params: { start_date: string; end_date: string }) {
    const { year, month } = getYearMonth(params.start_date);
    const { data } = await apiClient.get('/admin/finance/summary', {
        params: { year, month }
    });
    return data;
}
```

#### Testing Requirements

**Every new endpoint needs:**

1. **Unit test for view logic**
```python
def test_get_dashboard_stats():
    response = client.get("/api/v1/admin/dashboard/stats", headers=admin_headers)
    assert response.status_code == 200
    assert "jobs_pending" in response.json()
```

2. **Permission test**
```python
def test_admin_only_endpoint():
    response = client.get("/api/v1/admin/staff", headers=staff_headers)
    assert response.status_code == 403
```

3. **Error case tests**
```python
def test_staff_not_found():
    response = client.get("/api/v1/admin/staff/999", headers=admin_headers)
    assert response.status_code == 404
    assert "not found" in response.json()["error"].lower()
```

4. **Frontend integration verification**
- Test API client calls endpoint correctly
- Test response mapping to TypeScript types
- Test error handling in UI

### Status Codes

- 200: Success
- 201: Created
- 400: Bad Request (validation)
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 422: Unprocessable Entity (business rule)
- 500: Server Error

## Security

### Environment Variables
- Never commit secrets to git
- Use `.env` for local development
- Use environment variables in production

### Input Validation
- Validate all inputs via Pydantic schemas
- Sanitize user inputs before database queries

### Authentication
- JWT tokens for API auth
- Short access token lifetime (1 hour)
- Refresh tokens for extended sessions

## File Organization

### Services Layer

```
src/services/
├── __init__.py
├── otp_service.py      # OTP sending/verification
├── payment_service.py  # Sepay integration
├── scheduling_service.py  # Job assignment logic
└── notification_service.py  # Alerts, emails
```

### API Layer

```
src/api/v1/routers/
├── __init__.py
├── auth_router.py
├── customer_router.py
├── staff_router.py
├── admin_router.py
└── payment_router.py
```

## Frontend Standards (Next.js/React)

### TypeScript Rules
- Strict mode enabled (`strict: true` in tsconfig.json)
- Type all props: `interface ComponentProps { ... }`
- Use `React.FC<Props>` for functional components
- Use discriminated unions for complex state
- Avoid `any` type

```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary';
  size: 'sm' | 'md' | 'lg';
  onClick: () => void;
}

export function Button({ variant, size, onClick }: ButtonProps) {
  return <button className={cn(styles[variant], styles[size])}>{children}</button>;
}
```

### Component Structure
```typescript
// File: src/components/FeatureName/ComponentName.tsx
'use client'; // if interactive

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface ComponentNameProps {
  // Props
}

export function ComponentName({ ...props }: ComponentNameProps): ReactNode {
  return <div>{/* JSX */}</div>;
}
```

### State Management

**Auth Context** (global, shared)
```typescript
const { user, isAuthenticated, login, logout } = useAuth();
```

**Zustand Stores** (lightweight global state)
```typescript
const useUiStore = create((set) => ({
  isSidebarOpen: true,
  toggleSidebar: () => set(state => ({ isSidebarOpen: !state.isSidebarOpen })),
}));
```

**React Query** (server state)
```typescript
const { data: users, isLoading } = useSuspenseQuery({
  queryKey: ['users'],
  queryFn: () => apiClient.get('/users'),
});
```

**Local State** (component-scoped)
```typescript
const [count, setCount] = useState(0);
```

### Form Patterns

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type FormData = z.infer<typeof schema>;

export function LoginForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email')} />
      {errors.email && <span>{errors.email.message}</span>}
    </form>
  );
}
```

### API Calls

**Via TanStack Query** (preferred)
```typescript
const { data, error, isLoading } = useQuery({
  queryKey: ['products'],
  queryFn: async () => {
    const response = await apiClient.get('/products');
    return response.data;
  },
});
```

**Via apiClient directly** (simple operations)
```typescript
try {
  const response = await apiClient.post('/auth/login', { email, password });
  const { access, refresh } = response.data;
  await login({ access, refresh });
} catch (error) {
  console.error(getErrorMessage(error));
}
```

### Mutation & Refetch Pattern

When backend mutation returns only `{message}` (no full object), fetch updated resource:

```typescript
// Pattern: Mutation + Refetch
async actionOnResource(id: number): Promise<Resource> {
  // Execute mutation (returns {message})
  await apiClient.post(`/resources/${id}/action`);

  // Fetch updated resource for UI consistency
  const { data } = await apiClient.get(`/resources/${id}`);
  return data;
}
```

**Examples:**
- Staff job actions: acceptJob, startJob, completeJob
- Customer order cancel
- Admin leave/job reviews

### Parameter Conversion Patterns

**Date Range to Year/Month**
```typescript
const getYearMonth = (dateStr: string): { year: number; month: number } => {
  const date = new Date(dateStr);
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,  // 1-based month
  };
};

// Usage
const { year, month } = getYearMonth(startDate);
await apiClient.get('/finance/summary', { params: { year, month } });
```

Applied to finance endpoints: getFinancialSummary, getFinanceOrders

### CSS/Styling

- Use Tailwind classes
- Create component styles via `cn()` utility
- Use CSS variables for theming
- Avoid CSS-in-JS except Tailwind

```typescript
export function Card({ variant = 'default', className }: CardProps) {
  return <div className={cn(
    'rounded-lg border p-4',
    variant === 'elevated' && 'shadow-lg',
    className
  )} />;
}
```

### File Organization

```
frontend/src/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout with providers
│   ├── (auth)/
│   │   ├── layout.tsx     # Auth layout
│   │   ├── login/page.tsx
│   │   └── customer-login/page.tsx
│   ├── customer/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── requests/
│   │   └── orders/
│   ├── staff/
│   └── admin/
├── components/
│   ├── ui/                # Base components (shadcn/ui)
│   ├── auth/              # Auth-related components
│   ├── customer/          # Customer portal components
│   ├── staff/             # Staff dashboard components
│   └── admin/             # Admin console components
├── lib/
│   ├── api/
│   │   ├── client.ts
│   │   └── auth.ts
│   ├── auth/
│   │   ├── context.tsx
│   │   └── storage.ts
│   └── utils.ts
├── types/
│   ├── auth.ts
│   ├── api.ts
│   └── common.ts
├── messages/              # i18n translations
└── __tests__/
    ├── components/
    ├── lib/
    └── integration/
```

### Testing

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LoginForm } from './LoginForm';

describe('LoginForm', () => {
  it('renders email input', () => {
    render(<LoginForm />);
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });

  it('submits form with valid data', async () => {
    // Test implementation
  });
});
```

## Git Conventions

### Commit Messages

```
feat(scope): add new feature
fix(scope): fix bug description
refactor(scope): code improvement
test(scope): add/update tests
docs(scope): update documentation
```

### Branch Naming

- `feature/description`
- `fix/description`
- `refactor/description`
- `frontend/description`
- `backend/description`
