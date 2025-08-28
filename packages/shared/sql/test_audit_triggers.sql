-- Test audit fields and triggers functionality
-- This file verifies that createdAt and updatedAt work correctly

-- Test 1: Insert a new user and check initial timestamps
INSERT INTO users (email, firstName, lastName, role) 
VALUES ('audit-test@example.com', 'Audit', 'Test', 'user');

-- Check that createdAt and updatedAt are set automatically
SELECT 
  email, 
  createdAt, 
  updatedAt,
  createdAt = updatedAt as "timestamps_match"
FROM users 
WHERE email = 'audit-test@example.com';

-- Wait a moment to ensure different timestamps
SELECT pg_sleep(1);

-- Test 2: Update the user and verify updatedAt changes
UPDATE users 
SET firstName = 'Updated', lastName = 'Name'
WHERE email = 'audit-test@example.com';

-- Check that updatedAt was automatically updated but createdAt remained the same
SELECT 
  email, 
  firstName,
  lastName,
  createdAt, 
  updatedAt,
  updatedAt > createdAt as "updated_at_is_newer"
FROM users 
WHERE email = 'audit-test@example.com';

-- Test 3: Multiple updates to verify trigger works consistently
UPDATE users 
SET role = 'admin'
WHERE email = 'audit-test@example.com';

SELECT pg_sleep(1);

UPDATE users 
SET department = 'Engineering'
WHERE email = 'audit-test@example.com';

-- Verify final state with all audit information
SELECT 
  email, 
  firstName,
  lastName,
  role,
  department,
  createdAt, 
  updatedAt,
  EXTRACT(EPOCH FROM (updatedAt - createdAt)) as "seconds_between_create_and_update"
FROM users 
WHERE email = 'audit-test@example.com';

-- Test 4: Verify trigger function exists and is properly configured
SELECT 
  t.tgname as trigger_name,
  t.tgenabled as trigger_enabled,
  p.proname as function_name
FROM pg_trigger t
JOIN pg_proc p ON t.tgfoid = p.oid
JOIN pg_class c ON t.tgrelid = c.oid
WHERE c.relname = 'users' 
  AND t.tgname = 'trigger_users_updated_at';

-- Clean up test data (uncomment to run cleanup)
-- DELETE FROM users WHERE email = 'audit-test@example.com';



