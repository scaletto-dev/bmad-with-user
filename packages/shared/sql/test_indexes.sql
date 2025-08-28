-- Test database indexes and performance
-- This file verifies that indexes are created correctly and performing well

-- Test 1: Verify all indexes exist
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes 
WHERE tablename = 'users'
ORDER BY indexname;

-- Test 2: Check index usage with EXPLAIN for common queries

-- Email lookup (should use unique index)
EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM users WHERE email = 'test@example.com';

-- Status filtering (should use idx_users_status)
EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM users WHERE status = 'active';

-- Name search (should use idx_users_name_search)
EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM users WHERE firstName = 'John' AND lastName = 'Doe';

-- Date sorting (should use idx_users_created_at)
EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM users ORDER BY createdAt DESC LIMIT 10;

-- Case-insensitive email search (should use idx_users_email_lower)
EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM users WHERE LOWER(email) = LOWER('TEST@EXAMPLE.COM');

-- Test 3: Complex query combining multiple indexed columns
EXPLAIN (ANALYZE, BUFFERS) 
SELECT 
  id, email, firstName, lastName, status, createdAt
FROM users 
WHERE status = 'active' 
  AND firstName ILIKE 'John%'
ORDER BY createdAt DESC 
LIMIT 25;

-- Test 4: Check index sizes and statistics
SELECT 
  schemaname,
  tablename,
  indexname,
  pg_size_pretty(pg_relation_size(indexrelid)) as index_size,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes 
WHERE schemaname = 'public' AND tablename = 'users'
ORDER BY pg_relation_size(indexrelid) DESC;

-- Test 5: Verify primary key constraint and index
SELECT 
  con.conname as constraint_name,
  con.contype as constraint_type,
  col.attname as column_name
FROM pg_constraint con
JOIN pg_class rel ON rel.oid = con.conrelid
JOIN pg_attribute col ON col.attrelid = con.conrelid 
  AND col.attnum = ANY(con.conkey)
WHERE rel.relname = 'users' 
  AND con.contype = 'p';

-- Test 6: Check unique constraints
SELECT 
  con.conname as constraint_name,
  con.contype as constraint_type,
  col.attname as column_name
FROM pg_constraint con
JOIN pg_class rel ON rel.oid = con.conrelid
JOIN pg_attribute col ON col.attrelid = con.conrelid 
  AND col.attnum = ANY(con.conkey)
WHERE rel.relname = 'users' 
  AND con.contype = 'u';

-- Test 7: Sample data for performance testing (insert if needed)
-- Uncomment the following to insert test data for performance analysis
/*
INSERT INTO users (email, firstName, lastName, status, role, department, createdAt) 
SELECT 
  'user' || generate_series || '@example.com',
  'FirstName' || generate_series,
  'LastName' || generate_series,
  CASE (generate_series % 3) 
    WHEN 0 THEN 'active'::user_status
    WHEN 1 THEN 'inactive'::user_status
    ELSE 'suspended'::user_status
  END,
  CASE (generate_series % 2)
    WHEN 0 THEN 'user'
    ELSE 'admin'
  END,
  'Department' || (generate_series % 5),
  NOW() - (generate_series || ' days')::interval
FROM generate_series(1, 1000);
*/



