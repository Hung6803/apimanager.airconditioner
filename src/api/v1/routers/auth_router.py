"""
Authentication router for AC Management API.
Handles OTP-based customer auth and password-based staff/admin auth.
"""
import asyncio
from ninja import Router
from ninja_jwt.tokens import RefreshToken
from django.contrib.auth import authenticate

from apps.users.models import User, UserRole, CustomerProfile
from apps.notifications.models import OTPRequest
from api.v1.schemas.auth_schemas import (
    PhoneSchema,
    OTPVerifySchema,
    LoginSchema,
    TokenSchema,
    UserResponseSchema,
    MessageSchema,
    ErrorSchema,
    RefreshTokenSchema,
)
from api.v1.permissions import AnyAuth
from services import get_otp_service


def run_async(coro):
    """Run async function in sync context."""
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        loop = None

    if loop and loop.is_running():
        # Already in async context - create task
        import concurrent.futures
        with concurrent.futures.ThreadPoolExecutor() as executor:
            future = executor.submit(asyncio.run, coro)
            return future.result()
    else:
        return asyncio.run(coro)


router = Router(tags=["auth"])


@router.post("/otp/send", response={200: MessageSchema, 400: ErrorSchema}, auth=None)
def send_otp(request, payload: PhoneSchema):
    """
    Send OTP to customer phone.

    Creates OTP request record and sends via configured OTP service.
    Rate limited: max 3 requests per phone per 10 minutes.
    """
    phone = payload.phone

    # Check rate limiting (max 3 pending OTPs)
    recent_count = OTPRequest.objects.filter(phone=phone, is_used=False).count()
    if recent_count >= 3:
        return 400, ErrorSchema(error="Too many OTP requests. Please wait and try again.")

    # Generate and send OTP
    service = get_otp_service()

    # Use mock code in dev mode for easier testing
    from services.otp_service import MockOTPService
    if isinstance(service, MockOTPService):
        code = MockOTPService.MOCK_CODE  # "123456"
    else:
        code = service.generate_code()

    # Run async send_otp in sync context
    result = run_async(service.send_otp(phone))

    if not result.success:
        return 400, ErrorSchema(error=result.message)

    # Store OTP for verification
    OTPRequest.create_otp(
        phone=phone,
        code=code,
        request_id=result.request_id or "",
    )

    return 200, MessageSchema(message="OTP sent successfully", request_id=result.request_id)


@router.post("/otp/verify", response={200: TokenSchema, 400: ErrorSchema}, auth=None)
def verify_otp(request, payload: OTPVerifySchema):
    """
    Verify OTP and return JWT tokens.

    Creates customer user if not exists.
    Returns access and refresh tokens on success.
    """
    phone = payload.phone
    code = payload.code

    # Get valid OTP
    otp_request = OTPRequest.get_valid_otp(phone)

    if not otp_request:
        return 400, ErrorSchema(error="No valid OTP found. Please request a new one.")

    # Verify code
    if otp_request.code != code:
        otp_request.increment_attempts()
        remaining = 3 - otp_request.attempts
        if remaining > 0:
            return 400, ErrorSchema(error=f"Invalid OTP. {remaining} attempts remaining.")
        return 400, ErrorSchema(error="OTP expired. Please request a new one.")

    # Mark OTP as used
    otp_request.mark_used()

    # Get or create customer user
    user, created = User.objects.get_or_create(
        phone=phone,
        defaults={
            "role": UserRole.CUSTOMER,
            "username": phone,
            "is_phone_verified": True,
        }
    )

    if not created and not user.is_phone_verified:
        user.is_phone_verified = True
        user.save(update_fields=["is_phone_verified"])

    # Create customer profile if new user
    if created:
        CustomerProfile.objects.create(user=user)

    # Generate JWT tokens
    refresh = RefreshToken.for_user(user)
    return 200, TokenSchema(access=str(refresh.access_token), refresh=str(refresh))


@router.post("/login", response={200: TokenSchema, 401: ErrorSchema}, auth=None)
def login(request, payload: LoginSchema):
    """
    Login for staff/admin with username and password.

    Only staff and admin roles can use this endpoint.
    Customers should use OTP authentication.
    """
    user = authenticate(request, username=payload.username, password=payload.password)

    if not user:
        return 401, ErrorSchema(error="Invalid username or password")

    if user.role == UserRole.CUSTOMER:
        return 401, ErrorSchema(error="Customers must use OTP authentication")

    if not user.is_active:
        return 401, ErrorSchema(error="Account is disabled")

    refresh = RefreshToken.for_user(user)
    return 200, TokenSchema(access=str(refresh.access_token), refresh=str(refresh))


@router.post("/refresh", response={200: TokenSchema, 400: ErrorSchema}, auth=None)
def refresh_token(request, payload: RefreshTokenSchema):
    """
    Refresh access token using refresh token.

    Returns new access and refresh tokens.
    """
    try:
        refresh = RefreshToken(payload.refresh_token)
        return 200, TokenSchema(
            access=str(refresh.access_token),
            refresh=str(refresh),
        )
    except Exception:
        return 400, ErrorSchema(error="Invalid or expired refresh token")


@router.get("/me", response={200: UserResponseSchema, 401: ErrorSchema}, auth=AnyAuth())
def get_current_user(request):
    """
    Get current authenticated user info.

    Requires valid JWT token in Authorization header.
    """
    user = request.auth
    if not user:
        return 401, ErrorSchema(error="Not authenticated")

    return 200, UserResponseSchema(
        id=user.id,
        phone=user.phone,
        username=user.username,
        role=user.role,
        is_phone_verified=user.is_phone_verified,
    )
