# OpenAPI Spec Generation

Django Ninja automatically generates OpenAPI specifications.

## How to Generate

**Method 1: Access via Browser (Server must be running)**
```bash
# Start the server
python manage.py runserver

# Navigate to
http://localhost:8000/api/v1/docs/openapi.json
```

**Method 2: Download via curl**
```bash
curl http://localhost:8000/api/v1/docs/openapi.json > docs/openapi.json
```

**Method 3: Interactive Documentation**
```bash
# Swagger UI
http://localhost:8000/api/v1/docs

# ReDoc
http://localhost:8000/api/v1/redoc
```

## Validation

```bash
# Install validator
npm install -g @apidevtools/swagger-cli

# Validate spec
swagger-cli validate docs/openapi.json
```

## Generate Static HTML Docs

```bash
# Install redoc-cli
npm install -g redoc-cli

# Generate HTML
redoc-cli bundle docs/openapi.json -o docs/api-docs.html
```

## Notes

- OpenAPI spec is auto-generated from Django Ninja routers and schemas
- Spec includes all endpoint definitions, request/response schemas, authentication
- Server must be running to access the generated spec
- Spec reflects current codebase state in real-time

## Last Updated

2025-12-22 (Phase 3: API Documentation)
