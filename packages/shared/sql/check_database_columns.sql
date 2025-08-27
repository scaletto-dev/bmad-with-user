-- Check the actual column names in the users table
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'users' 
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- Check existing triggers
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_timing,
    action_statement
FROM information_schema.triggers 
WHERE event_object_table = 'users';

-- Test a simple update to see what happens
-- (This is just for reference, don't run unless needed)
-- UPDATE users SET email = email WHERE id = (SELECT id FROM users LIMIT 1);
