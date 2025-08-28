-- Fix PostgreSQL column names for case sensitivity
-- Run this SQL in your Supabase SQL Editor to fix existing database

-- First, drop the table if it exists (WARNING: This will delete all data!)
-- Only run this if you don't have important data
DROP TABLE IF EXISTS users CASCADE;
DROP TYPE IF EXISTS user_status CASCADE;

-- Recreate the table with proper column names
-- Create ENUM type for user status
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended');

-- Create users table with all 15 fields and proper quoted column names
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

-- Add length constraints for security
ALTER TABLE users 
ADD CONSTRAINT users_firstName_length_check 
CHECK (length("firstName") >= 1 AND length("firstName") <= 100);

ALTER TABLE users 
ADD CONSTRAINT users_lastName_length_check 
CHECK (length("lastName") >= 1 AND length("lastName") <= 100);

-- Create indexes for performance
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

-- Add sample data for testing
INSERT INTO users (email, "firstName", "lastName", role, department, "jobTitle") VALUES
('john.doe@example.com', 'John', 'Doe', 'admin', 'Engineering', 'Software Engineer'),
('jane.smith@example.com', 'Jane', 'Smith', 'user', 'Marketing', 'Marketing Manager'),
('bob.wilson@example.com', 'Bob', 'Wilson', 'user', 'Sales', 'Sales Representative'),
('alice.brown@example.com', 'Alice', 'Brown', 'admin', 'Engineering', 'Tech Lead'),
('charlie.davis@example.com', 'Charlie', 'Davis', 'user', 'Support', 'Customer Support');

-- Verify the data was inserted correctly
SELECT id, email, "firstName", "lastName", status, role, department, "jobTitle", "createdAt", "updatedAt" FROM users;



