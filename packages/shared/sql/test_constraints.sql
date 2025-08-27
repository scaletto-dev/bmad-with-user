-- Test data for validating database constraints
-- This file contains test cases to verify constraint enforcement

-- Test 1: Valid user insertion (should succeed)
INSERT INTO users (email, firstName, lastName, role) 
VALUES ('test@example.com', 'John', 'Doe', 'user');

-- Test 2: Duplicate email constraint (should fail)
INSERT INTO users (email, firstName, lastName, role) 
VALUES ('test@example.com', 'Jane', 'Smith', 'admin');

-- Test 3: Missing required firstName (should fail)
INSERT INTO users (email, lastName, role) 
VALUES ('test2@example.com', 'Johnson', 'user');

-- Test 4: Missing required lastName (should fail)
INSERT INTO users (email, firstName, role) 
VALUES ('test3@example.com', 'Alice', 'user');

-- Test 5: Invalid email format (should fail)
INSERT INTO users (email, firstName, lastName, role) 
VALUES ('invalid-email', 'Bob', 'Wilson', 'user');

-- Test 6: Valid user with all optional fields
INSERT INTO users (
  email, firstName, lastName, phone, avatar, status, role, 
  department, jobTitle, dateOfBirth, address, city, country, notes
) VALUES (
  'full@example.com', 'Sarah', 'Connor', '+1-555-0123', 
  'https://example.com/avatar.jpg', 'active', 'admin',
  'Engineering', 'Software Engineer', '1985-07-13',
  '123 Tech Street', 'San Francisco', 'USA', 
  'Test user with all fields populated'
);

-- Test 7: Default status validation
INSERT INTO users (email, firstName, lastName, role) 
VALUES ('default@example.com', 'Default', 'User', 'user');

-- Verify default status is 'active'
SELECT email, status FROM users WHERE email = 'default@example.com';

-- Test 8: Valid status enum values
INSERT INTO users (email, firstName, lastName, status, role) 
VALUES ('inactive@example.com', 'Inactive', 'User', 'inactive', 'user');

INSERT INTO users (email, firstName, lastName, status, role) 
VALUES ('suspended@example.com', 'Suspended', 'User', 'suspended', 'user');

-- Test 9: Invalid status enum value (should fail)
INSERT INTO users (email, firstName, lastName, status, role) 
VALUES ('invalid@example.com', 'Invalid', 'Status', 'unknown', 'user');

-- Test 10: Very long firstName (should fail due to length constraint)
INSERT INTO users (email, firstName, lastName, role) 
VALUES ('long@example.com', REPEAT('A', 101), 'Test', 'user');

-- Test 11: Empty firstName (should fail due to length constraint)
INSERT INTO users (email, firstName, lastName, role) 
VALUES ('empty@example.com', '', 'Test', 'user');

-- Clean up test data (uncomment to run cleanup)
-- DELETE FROM users WHERE email LIKE '%@example.com';
