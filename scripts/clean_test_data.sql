-- =============================================================================
-- SQL Script to Clean Test Data from AC Management Database
-- Keeps: Admin account, Products, Services, Skills, Equipment (reference data)
-- Deletes: Test orders, jobs, users (customers/staff), payments, etc.
-- =============================================================================
-- Run this in PostgreSQL or your database client
-- IMPORTANT: Make sure to backup your database before running this script!
-- =============================================================================

-- Step 1: Delete job-related data (most dependent tables first)
-- Job equipment assignments
DELETE FROM job_equipment;

-- Job swap requests
DELETE FROM job_swap_requests;

-- Jobs
DELETE FROM jobs;

-- Step 2: Delete payment data
-- Payments
DELETE FROM payments;

-- Step 3: Delete order data
-- Order items
DELETE FROM order_items;

-- Orders
DELETE FROM orders;

-- Step 4: Delete leave requests
DELETE FROM leave_requests;

-- Step 5: Delete warranties (linked to customers)
DELETE FROM warranties;

-- Step 6: Delete OTP requests
DELETE FROM otp_requests;

-- Step 7: Delete user profiles (except admin)
-- Delete customer profiles (all - they belong to customer users)
DELETE FROM customer_profiles;

-- Delete staff profiles (all - they belong to staff users)
DELETE FROM staff_profiles;

-- Step 8: Delete non-admin users
-- Keep users with role='admin' or is_superuser=true
DELETE FROM users
WHERE role != 'admin'
  AND is_superuser = false;

-- Step 9: Reset sequences (optional - for clean IDs on next test)
-- Uncomment if you want IDs to start from 1 again

-- For PostgreSQL:
-- SELECT setval('orders_id_seq', 1, false);
-- SELECT setval('order_items_id_seq', 1, false);
-- SELECT setval('jobs_id_seq', 1, false);
-- SELECT setval('job_equipment_id_seq', 1, false);
-- SELECT setval('job_swap_requests_id_seq', 1, false);
-- SELECT setval('payments_id_seq', 1, false);
-- SELECT setval('sepay_webhook_logs_id_seq', 1, false);
-- SELECT setval('leave_requests_id_seq', 1, false);
-- SELECT setval('warranties_id_seq', 1, false);
-- SELECT setval('otp_requests_id_seq', 1, false);
-- SELECT setval('customer_profiles_id_seq', 1, false);
-- SELECT setval('staff_profiles_id_seq', 1, false);

COMMIT;

-- =============================================================================
-- Verification queries (run after cleaning to verify)
-- =============================================================================

-- Check remaining users (should only be admin)
-- SELECT id, username, role, is_superuser, is_staff FROM users;

-- Check counts of cleaned tables (all should be 0)
-- SELECT 'orders' as table_name, COUNT(*) as count FROM orders
-- UNION ALL SELECT 'order_items', COUNT(*) FROM order_items
-- UNION ALL SELECT 'jobs', COUNT(*) FROM jobs
-- UNION ALL SELECT 'job_equipment', COUNT(*) FROM job_equipment
-- UNION ALL SELECT 'job_swap_requests', COUNT(*) FROM job_swap_requests
-- UNION ALL SELECT 'payments', COUNT(*) FROM payments
-- UNION ALL SELECT 'leave_requests', COUNT(*) FROM leave_requests
-- UNION ALL SELECT 'warranties', COUNT(*) FROM warranties
-- UNION ALL SELECT 'customer_profiles', COUNT(*) FROM customer_profiles
-- UNION ALL SELECT 'staff_profiles', COUNT(*) FROM staff_profiles;

-- Check reference data is preserved (should have data)
-- SELECT 'products' as table_name, COUNT(*) as count FROM products WHERE is_active = true
-- UNION ALL SELECT 'services', COUNT(*) FROM services WHERE is_active = true
-- UNION ALL SELECT 'skills', COUNT(*) FROM skills WHERE is_active = true
-- UNION ALL SELECT 'equipment', COUNT(*) FROM equipment WHERE is_active = true;
