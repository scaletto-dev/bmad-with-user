# Environment Setup Instructions

## Fix for Supabase API Key Error

The error you're seeing is because the Supabase environment variables are not configured. Here's how to fix it:

### Step 1: Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Create a new project
4. Wait for the project to be ready

### Step 2: Get Your API Keys

1. In your Supabase dashboard, go to **Settings > API**
2. Copy the following values:
   - **Project URL** (e.g., `https://your-project.supabase.co`)
   - **anon public key** (starts with `eyJ...`)
   - **service_role secret key** (starts with `eyJ...`)

### Step 3: Create Environment File

Create a file named `.env.local` in the `apps/web/` directory with this content:

```env
# Database Configuration (Supabase)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Next.js Public Variables (for frontend access)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Next.js Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

**Important:** Replace the example values with your actual Supabase project values.

### Step 4: Create Database Schema

In your Supabase dashboard, go to **SQL Editor** and run this SQL to create the users table:

```sql
-- Create ENUM type for user status
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended');

-- Create users table with all 15 fields
CREATE TABLE users (
  -- Primary key and identification
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Required personal information
  email VARCHAR(255) NOT NULL UNIQUE,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  
  -- Optional contact information
  phone VARCHAR(20),
  avatar TEXT,
  
  -- User classification and status
  status user_status DEFAULT 'active' NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  
  -- Optional organizational information
  department VARCHAR(100),
  jobTitle VARCHAR(100),
  
  -- Optional personal information
  dateOfBirth DATE,
  
  -- Optional location information
  address VARCHAR(255),
  city VARCHAR(100),
  country VARCHAR(100),
  
  -- Optional administrative notes
  notes TEXT,
  
  -- Audit fields
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updatedAt TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Add email format validation constraint
ALTER TABLE users 
ADD CONSTRAINT users_email_format_check 
CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

-- Create indexes for performance
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_name_search ON users(firstName, lastName);
CREATE INDEX idx_users_created_at ON users(createdAt);
CREATE INDEX idx_users_email_lower ON users(LOWER(email));

-- Create trigger function for automatic updatedAt updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updatedAt = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger on users table
CREATE TRIGGER trigger_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

### Step 5: Add Sample Data (Optional)

If you want to see the table working with sample data, run this SQL:

```sql
-- Insert sample users
INSERT INTO users (email, firstName, lastName, role, department, jobTitle) VALUES
('john.doe@example.com', 'John', 'Doe', 'admin', 'Engineering', 'Software Engineer'),
('jane.smith@example.com', 'Jane', 'Smith', 'user', 'Marketing', 'Marketing Manager'),
('bob.wilson@example.com', 'Bob', 'Wilson', 'user', 'Sales', 'Sales Representative'),
('alice.brown@example.com', 'Alice', 'Brown', 'admin', 'Engineering', 'Tech Lead'),
('charlie.davis@example.com', 'Charlie', 'Davis', 'user', 'Support', 'Customer Support');
```

### Step 6: Restart Development Server

After setting up the environment variables:

```bash
npm run dev
```

### Step 7: Test the Application

1. Open [http://localhost:3000](http://localhost:3000)
2. Navigate to the Users page
3. You should see the user table with your data

## Troubleshooting

### If you still get API key errors:

1. Double-check that your `.env.local` file is in the correct location: `apps/web/.env.local`
2. Verify that your API keys are correct (copy them again from Supabase dashboard)
3. Make sure you restart the development server after adding environment variables
4. Check that there are no extra spaces or quotes around your environment variable values

### If the table doesn't load:

1. Check the browser console for errors
2. Verify that the users table was created successfully in Supabase
3. Make sure your Supabase project is active and not paused

### Environment File Location

The environment file should be located at:
```
apps/web/.env.local
```

NOT at the root of the project.
