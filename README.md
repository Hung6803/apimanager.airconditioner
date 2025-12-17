# AC Management System Backend

Django Ninja API for air conditioning service management.

## Features

- **Customer Portal**: Service requests, payments, history
- **Staff Management**: Job assignments, leave, swaps
- **Admin Dashboard**: Scheduling, finances, reports
- **Payment Integration**: Sepay VietQR payments
- **OTP Authentication**: Phone-based auth for customers

## Tech Stack

- Python 3.12+
- Django 5.x
- Django Ninja (REST API)
- PostgreSQL
- JWT Authentication

## Quick Start

```bash
# Create virtual environment
python -m venv .venv

# Activate (Windows)
.venv\Scripts\activate

# Activate (Linux/Mac)
source .venv/bin/activate

# Install dependencies
pip install -r requirements-dev.txt

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Run migrations
cd src
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run server
python manage.py runserver
```

## API Documentation

- Swagger UI: http://localhost:8000/api/v1/docs
- OpenAPI JSON: http://localhost:8000/api/v1/openapi.json

## Testing

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=apps --cov=services --cov-report=html

# Run specific tests
pytest src/tests/test_api/
```

## Project Structure

```
src/
├── config/              # Django settings
│   └── settings/        # Environment configs
├── apps/                # Django apps
│   ├── core/            # Base models
│   ├── users/           # Authentication
│   ├── products/        # Catalog
│   ├── orders/          # Orders
│   ├── scheduling/      # Jobs, leaves
│   ├── payments/        # Sepay integration
│   └── notifications/   # OTP
├── api/v1/              # API routers
├── services/            # Business logic
└── tests/               # Test suite
```

## Environment Variables

See `.env.example` for all configuration options.

## License

MIT
