#!/usr/bin/env python
"""
Comprehensive API Test Script for AC Management System.
Tests all endpoints in sequence with real HTTP requests.

Usage:
    python scripts/test_all_apis.py
    python scripts/test_all_apis.py --base-url http://localhost:8000
"""
import argparse
import json
import sys
from datetime import date, timedelta
from typing import Optional

import httpx

# ANSI colors for output
GREEN = "\033[92m"
RED = "\033[91m"
YELLOW = "\033[93m"
BLUE = "\033[94m"
RESET = "\033[0m"
BOLD = "\033[1m"


class APITester:
    """API test runner with state management."""

    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url.rstrip("/")
        self.api_url = f"{self.base_url}/api/v1"
        self.client = httpx.Client(timeout=30.0)

        # State - tokens and IDs from responses
        self.customer_token: Optional[str] = None
        self.staff_token: Optional[str] = None
        self.admin_token: Optional[str] = None
        self.order_id: Optional[str] = None
        self.job_id: Optional[str] = None
        self.payment_id: Optional[str] = None
        self.leave_id: Optional[str] = None
        self.product_id: Optional[str] = None
        self.service_id: Optional[str] = None

        # Test results
        self.passed = 0
        self.failed = 0
        self.results = []

    def log(self, message: str, color: str = RESET):
        """Print colored message."""
        print(f"{color}{message}{RESET}")

    def test(self, name: str, method: str, endpoint: str,
             data: dict = None, headers: dict = None,
             expected_status: int = 200, auth_token: str = None,
             allow_status: list = None) -> dict:
        """
        Execute a single API test.

        Returns response JSON or empty dict on failure.
        """
        url = f"{self.api_url}{endpoint}"
        req_headers = {"Content-Type": "application/json"}

        if auth_token:
            req_headers["Authorization"] = f"Bearer {auth_token}"
        if headers:
            req_headers.update(headers)

        try:
            if method.upper() == "GET":
                response = self.client.get(url, headers=req_headers, params=data)
            elif method.upper() == "POST":
                response = self.client.post(url, headers=req_headers, json=data)
            elif method.upper() == "PUT":
                response = self.client.put(url, headers=req_headers, json=data)
            elif method.upper() == "PATCH":
                response = self.client.patch(url, headers=req_headers, json=data)
            elif method.upper() == "DELETE":
                response = self.client.delete(url, headers=req_headers)
            else:
                raise ValueError(f"Unknown method: {method}")

            # Check if status is expected or in allowed list
            allowed = allow_status or []
            status_ok = response.status_code == expected_status or response.status_code in allowed
            result_json = {}

            try:
                result_json = response.json()
            except json.JSONDecodeError:
                pass

            if status_ok:
                self.passed += 1
                self.log(f"  [OK] {name} [{response.status_code}]", GREEN)
                self.results.append((name, True, response.status_code))
            else:
                self.failed += 1
                self.log(f"  [FAIL] {name} [{response.status_code}] expected {expected_status}", RED)
                self.log(f"    Response: {result_json}", YELLOW)
                self.results.append((name, False, response.status_code))

            return result_json

        except Exception as e:
            self.failed += 1
            self.log(f"  [FAIL] {name} - Error: {e}", RED)
            self.results.append((name, False, str(e)))
            return {}

    def run_all_tests(self):
        """Run all API tests in sequence."""
        self.log(f"\n{BOLD}{'='*60}", BLUE)
        self.log(f"AC Management API Test Suite", BLUE)
        self.log(f"Base URL: {self.api_url}", BLUE)
        self.log(f"{'='*60}{RESET}\n", BLUE)

        # 1. Health Check
        self.log(f"{BOLD}[1] Health Check{RESET}", BLUE)
        self.test("Health check", "GET", "/health")

        # 2. Auth - OTP Flow (Customer)
        self.log(f"\n{BOLD}[2] Auth - Customer OTP Flow{RESET}", BLUE)
        self.test("Send OTP", "POST", "/auth/otp/send",
                  data={"phone": "0901234567"})

        result = self.test("Verify OTP", "POST", "/auth/otp/verify",
                          data={"phone": "0901234567", "code": "123456"})
        if result.get("access"):
            self.customer_token = result["access"]
            self.log(f"    -> Customer token acquired", YELLOW)

        # 3. Auth - Staff/Admin Login
        self.log(f"\n{BOLD}[3] Auth - Staff/Admin Login{RESET}", BLUE)

        # First, we need staff and admin users - create via admin endpoint or assume they exist
        result = self.test("Login as admin", "POST", "/auth/login",
                          data={"username": "hung6803", "password": "hung6803"},
                          expected_status=200)
        if result.get("access"):
            self.admin_token = result["access"]
            self.log(f"    -> Admin token acquired", YELLOW)
        else:
            self.log(f"    -> Admin login failed - create admin user first", YELLOW)

        # 4. Customer APIs
        self.log(f"\n{BOLD}[4] Customer APIs{RESET}", BLUE)

        if self.customer_token:
            # Products (no auth required)
            result = self.test("List products", "GET", "/customer/products")
            if result.get("items") and len(result["items"]) > 0:
                self.product_id = result["items"][0].get("id")

            # Services (no auth required)
            result = self.test("List services", "GET", "/customer/services")
            if result.get("items") and len(result["items"]) > 0:
                self.service_id = result["items"][0].get("id")

            # Profile
            self.test("Get profile", "GET", "/customer/profile",
                     auth_token=self.customer_token)

            self.test("Update profile", "PATCH", "/customer/profile",
                     data={"first_name": "Test", "last_name": "User"},
                     auth_token=self.customer_token)

            # Create order (if we have a service)
            if self.service_id:
                result = self.test("Create order", "POST", "/customer/orders",
                                  data={
                                      "items": [{"service_id": self.service_id}],
                                      "address": {
                                          "address": "123 Test Street",
                                          "district": "District 1",
                                          "city": "Ho Chi Minh",
                                          "contact_phone": "0901234567"
                                      }
                                  },
                                  auth_token=self.customer_token,
                                  expected_status=201)
                if result.get("id"):
                    self.order_id = result["id"]
                    self.log(f"    -> Order created: {self.order_id}", YELLOW)

            # List orders
            self.test("List orders", "GET", "/customer/orders",
                     auth_token=self.customer_token)

            # Get order detail
            if self.order_id:
                self.test("Get order detail", "GET", f"/customer/orders/{self.order_id}",
                         auth_token=self.customer_token)

            # Warranties
            self.test("List warranties", "GET", "/customer/warranties",
                     auth_token=self.customer_token)
        else:
            self.log("  Skipping customer tests - no token", YELLOW)

        # 5. Payment APIs
        self.log(f"\n{BOLD}[5] Payment APIs{RESET}", BLUE)

        if self.customer_token and self.order_id:
            result = self.test("Create payment", "POST", "/payments/create",
                              data={"order_id": self.order_id},
                              auth_token=self.customer_token,
                              expected_status=201)
            if result.get("id"):
                self.payment_id = result["id"]
                self.log(f"    -> Payment created: {self.payment_id}", YELLOW)
                self.log(f"    -> QR URL: {result.get('qr_code_url', 'N/A')}", YELLOW)

            if self.payment_id:
                self.test("Get payment status", "GET", f"/payments/{self.payment_id}/status",
                         auth_token=self.customer_token)

            # Test webhook (mock)
            self.test("Webhook (mock)", "POST", "/payments/webhook/sepay",
                     data={
                         "transaction_id": "TXN-TEST-WEBHOOK",
                         "amount": 500000,
                         "status": "success",
                         "reference": self.order_id or "test"
                     },
                     headers={"X-Sepay-Signature": "test-signature"})
        else:
            self.log("  Skipping payment tests - no order", YELLOW)

        # 6. Admin APIs
        self.log(f"\n{BOLD}[6] Admin APIs{RESET}", BLUE)

        if self.admin_token:
            # Staff management
            result = self.test("List staff", "GET", "/admin/staff",
                              auth_token=self.admin_token)

            # Create staff (may fail if already exists - both 201 and 400 are acceptable)
            result = self.test("Create staff", "POST", "/admin/staff",
                     data={
                         "username": "teststaff",
                         "password": "staff123",
                         "first_name": "Test",
                         "last_name": "Staff",
                         "phone": "0909999999",
                         "employee_code": "EMP-TEST",
                         "skills": ["installation", "repair"],
                         "max_daily_jobs": 5
                     },
                     auth_token=self.admin_token,
                     expected_status=201,
                     allow_status=[400])  # 400 = already exists

            # Now login as staff
            result = self.test("Login as staff", "POST", "/auth/login",
                              data={"username": "teststaff", "password": "staff123"})
            if result.get("access"):
                self.staff_token = result["access"]
                self.log(f"    -> Staff token acquired", YELLOW)

            # Scheduling suggestions
            today = date.today().isoformat()
            self.test("Get scheduling suggestions", "GET", "/admin/scheduling/suggestions",
                     data={
                         "target_date": today,
                         "service_types": "installation",
                         "district": "District 1"
                     },
                     auth_token=self.admin_token)

            # List jobs
            result = self.test("List jobs", "GET", "/admin/jobs",
                              auth_token=self.admin_token)

            # Create job from order
            if self.order_id:
                result = self.test("Create job", "POST", "/admin/jobs",
                                  data={
                                      "order_id": self.order_id,
                                      "scheduled_date": today,
                                      "scheduled_time": "10:00:00",
                                      "estimated_duration_mins": 60,
                                      "base_payment": "200000"
                                  },
                                  auth_token=self.admin_token,
                                  expected_status=201)
                if result.get("id"):
                    self.job_id = result["id"]
                    self.log(f"    -> Job created: {self.job_id}", YELLOW)

            # Leave requests
            self.test("List leave requests", "GET", "/admin/leave-requests",
                     auth_token=self.admin_token)

            # Finance
            self.test("Get financial summary", "GET", "/admin/finance/summary",
                     data={"year": 2024, "month": 12},
                     auth_token=self.admin_token)

            self.test("List orders (finance)", "GET", "/admin/finance/orders",
                     data={"year": 2024, "month": 12},
                     auth_token=self.admin_token)
        else:
            self.log("  Skipping admin tests - no token", YELLOW)

        # 7. Staff APIs
        self.log(f"\n{BOLD}[7] Staff APIs{RESET}", BLUE)

        if self.staff_token:
            # Profile
            self.test("Get staff profile", "GET", "/staff/profile",
                     auth_token=self.staff_token)

            # Jobs
            result = self.test("List staff jobs", "GET", "/staff/jobs",
                              auth_token=self.staff_token)

            # If we have a job assigned to this staff
            if self.job_id and self.admin_token:
                # First assign the job to staff
                self.test("Assign job to staff", "POST", f"/admin/jobs/{self.job_id}/assign",
                         data={"staff_id": "current"},  # This might need actual staff ID
                         auth_token=self.admin_token)

            # Leave requests
            self.test("List my leave requests", "GET", "/staff/leave-requests",
                     auth_token=self.staff_token)

            # Create leave request
            tomorrow = (date.today() + timedelta(days=1)).isoformat()
            next_week = (date.today() + timedelta(days=7)).isoformat()
            result = self.test("Create leave request", "POST", "/staff/leave-requests",
                              data={
                                  "start_date": tomorrow,
                                  "end_date": next_week,
                                  "reason": "Test vacation"
                              },
                              auth_token=self.staff_token,
                              expected_status=201)
            if result.get("id"):
                self.leave_id = result["id"]

            # Swap requests
            self.test("List received swap requests", "GET", "/staff/swap-requests/received",
                     auth_token=self.staff_token)

            # Salary report
            self.test("Get salary report", "GET", "/staff/salary/2024/12",
                     auth_token=self.staff_token)
        else:
            self.log("  Skipping staff tests - no token", YELLOW)

        # 8. Auth - Additional
        self.log(f"\n{BOLD}[8] Auth - Additional{RESET}", BLUE)

        if self.customer_token:
            self.test("Get current user (customer)", "GET", "/auth/me",
                     auth_token=self.customer_token)

        if self.admin_token:
            self.test("Get current user (admin)", "GET", "/auth/me",
                     auth_token=self.admin_token)

        # Print summary
        self.print_summary()

    def print_summary(self):
        """Print test summary."""
        total = self.passed + self.failed
        self.log(f"\n{BOLD}{'='*60}", BLUE)
        self.log(f"TEST SUMMARY", BLUE)
        self.log(f"{'='*60}{RESET}", BLUE)
        self.log(f"Total: {total}", RESET)
        self.log(f"Passed: {self.passed}", GREEN)
        self.log(f"Failed: {self.failed}", RED if self.failed > 0 else GREEN)

        if self.failed > 0:
            self.log(f"\n{BOLD}Failed Tests:{RESET}", RED)
            for name, passed, status in self.results:
                if not passed:
                    self.log(f"  - {name}: {status}", RED)

        self.log(f"\n{'='*60}\n", BLUE)

    def close(self):
        """Close HTTP client."""
        self.client.close()


def main():
    parser = argparse.ArgumentParser(description="Test all AC Management APIs")
    parser.add_argument("--base-url", default="http://localhost:8000",
                       help="Base URL of the API server")
    args = parser.parse_args()

    tester = APITester(base_url=args.base_url)
    try:
        tester.run_all_tests()
    finally:
        tester.close()

    # Exit with error code if tests failed
    sys.exit(1 if tester.failed > 0 else 0)


if __name__ == "__main__":
    main()
