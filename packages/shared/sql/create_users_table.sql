  -- User Management Application Database Schema
  -- Users table with 15 fields and proper constraints

  -- Create ENUM type for user status
  CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended');

  -- Create users table with all 15 fields
  CREATE TABLE users (
    -- Primary key and identification
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
      -- Required personal information
  email VARCHAR(255) NOT NULL UNIQUE,
  "firstName" VARCHAR(100) NOT NULL,
  "lastName" VARCHAR(100) NOT NULL,
  
  -- Optional contact information
  phone VARCHAR(20),
  avatar TEXT,
  
  -- User classification and status
  status user_status DEFAULT 'active' NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  
  -- Optional organizational information
  department VARCHAR(100),
  "jobTitle" VARCHAR(100),
  
  -- Optional personal information
  "dateOfBirth" DATE,
    
    -- Optional location information
    address VARCHAR(255),
    city VARCHAR(100),
    country VARCHAR(100),
    
    -- Optional administrative notes
    notes TEXT,
    
      -- Audit fields
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
  );

  -- Add email format validation constraint
  ALTER TABLE users 
  ADD CONSTRAINT users_email_format_check 
  CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

  -- Add constraints for required fields (already handled by NOT NULL above)
-- Add length constraints for security
ALTER TABLE users 
ADD CONSTRAINT users_firstName_length_check 
CHECK (length("firstName") >= 1 AND length("firstName") <= 100);

ALTER TABLE users 
ADD CONSTRAINT users_lastName_length_check 
CHECK (length("lastName") >= 1 AND length("lastName") <= 100);

  -- Create indexes for performance
  -- Unique index on email (automatically created with UNIQUE constraint)
  -- Index on status for filtering
  CREATE INDEX idx_users_status ON users(status);

  -- Composite index on firstName and lastName for name searches
CREATE INDEX idx_users_name_search ON users("firstName", "lastName");

-- Index on createdAt for sorting
CREATE INDEX idx_users_created_at ON users("createdAt");

  -- Index on email for case-insensitive searches
  CREATE INDEX idx_users_email_lower ON users(LOWER(email));

  -- Create trigger function for automatic updatedAt updates
  CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

  -- Create trigger on users table
  CREATE TRIGGER trigger_users_updated_at
      BEFORE UPDATE ON users
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();

  -- Add comments for documentation
  COMMENT ON TABLE users IS 'User management table with comprehensive profile information';
  COMMENT ON COLUMN users.id IS 'UUID primary key, auto-generated';
  COMMENT ON COLUMN users.email IS 'Unique email address, required for identification';
  COMMENT ON COLUMN users."firstName" IS 'User first name, required';
COMMENT ON COLUMN users."lastName" IS 'User last name, required';
COMMENT ON COLUMN users.phone IS 'Contact phone number, optional';
COMMENT ON COLUMN users.avatar IS 'URL to profile image, optional';
COMMENT ON COLUMN users.status IS 'User status: active, inactive, or suspended';
COMMENT ON COLUMN users.role IS 'User role/type, configurable';
COMMENT ON COLUMN users.department IS 'Organizational department, optional';
COMMENT ON COLUMN users."jobTitle" IS 'User job position, optional';
COMMENT ON COLUMN users."dateOfBirth" IS 'Birth date for demographics, optional';
COMMENT ON COLUMN users.address IS 'Physical address, optional';
COMMENT ON COLUMN users.city IS 'City location, optional';
COMMENT ON COLUMN users.country IS 'Country location, optional';
COMMENT ON COLUMN users.notes IS 'Administrative notes, optional';
COMMENT ON COLUMN users."createdAt" IS 'Record creation timestamp';
COMMENT ON COLUMN users."updatedAt" IS 'Record last update timestamp';
