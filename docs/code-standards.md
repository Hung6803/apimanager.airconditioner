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
