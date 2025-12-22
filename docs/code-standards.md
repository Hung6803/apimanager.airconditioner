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

### Response Format

```python
# Success
{"data": {...}, "message": "Success"}

# Error
{"detail": "Error message", "code": "ERROR_CODE"}
```

### Status Codes

- 200: Success
- 201: Created
- 400: Bad Request (validation)
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 422: Unprocessable Entity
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
