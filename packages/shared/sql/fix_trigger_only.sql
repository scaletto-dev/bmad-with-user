-- Fix ONLY the trigger function without dropping table or losing data
-- This script safely updates the trigger to handle case-sensitive column names

-- Drop existing trigger and function
DROP TRIGGER IF EXISTS trigger_users_updated_at ON users;
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Recreate trigger function with proper case-sensitive column reference
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    -- Use quoted column name to preserve case sensitivity
    NEW."updatedAt" = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Recreate trigger on users table
CREATE TRIGGER trigger_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Verify the trigger was created successfully
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_timing
FROM information_schema.triggers 
WHERE trigger_name = 'trigger_users_updated_at';

-- Test message
SELECT 'Trigger has been fixed successfully!' as status;
