# 🔧 Sửa lỗi Database Schema - PostgreSQL Case Sensitivity

## Vấn đề
Lỗi: `column users.createdAt does not exist` - PostgreSQL tự động chuyển tên column camelCase thành lowercase nếu không có dấu ngoặc kép.

## Giải pháp

### Bước 1: Chạy SQL để sửa Database Schema

Trong Supabase SQL Editor, chạy script này để tạo lại table với tên column đúng:

```sql
-- CẢNH BÁO: Script này sẽ xóa table hiện tại và tạo lại
-- Chỉ chạy nếu bạn chưa có data quan trọng

-- Xóa table cũ
DROP TABLE IF EXISTS users CASCADE;
DROP TYPE IF EXISTS user_status CASCADE;

-- Tạo lại với tên column đúng
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  "firstName" VARCHAR(100) NOT NULL,
  "lastName" VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  avatar TEXT,
  status user_status DEFAULT 'active' NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  department VARCHAR(100),
  "jobTitle" VARCHAR(100),
  "dateOfBirth" DATE,
  address VARCHAR(255),
  city VARCHAR(100),
  country VARCHAR(100),
  notes TEXT,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Constraints
ALTER TABLE users 
ADD CONSTRAINT users_email_format_check 
CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

ALTER TABLE users 
ADD CONSTRAINT users_firstName_length_check 
CHECK (length("firstName") >= 1 AND length("firstName") <= 100);

ALTER TABLE users 
ADD CONSTRAINT users_lastName_length_check 
CHECK (length("lastName") >= 1 AND length("lastName") <= 100);

-- Indexes
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_name_search ON users("firstName", "lastName");
CREATE INDEX idx_users_created_at ON users("createdAt");
CREATE INDEX idx_users_email_lower ON users(LOWER(email));

-- Trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger
CREATE TRIGGER trigger_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Sample data
INSERT INTO users (email, "firstName", "lastName", role, department, "jobTitle") VALUES
('john.doe@example.com', 'John', 'Doe', 'admin', 'Engineering', 'Software Engineer'),
('jane.smith@example.com', 'Jane', 'Smith', 'user', 'Marketing', 'Marketing Manager'),
('bob.wilson@example.com', 'Bob', 'Wilson', 'user', 'Sales', 'Sales Representative'),
('alice.brown@example.com', 'Alice', 'Brown', 'admin', 'Engineering', 'Tech Lead'),
('charlie.davis@example.com', 'Charlie', 'Davis', 'user', 'Support', 'Customer Support');
```

### Bước 2: Restart Development Server

Sau khi chạy SQL:

```bash
npm run dev
```

### Bước 3: Test Application

1. Mở http://localhost:3000
2. Đi đến trang Users 
3. Bạn sẽ thấy table với sample data

## Lý do lỗi xảy ra

**PostgreSQL Case Sensitivity:**
- `createdAt` → tự động thành `createdat` (lowercase)
- `"createdAt"` → giữ nguyên `createdAt` (camelCase)

**Các column cần dấu ngoặc kép:**
- `"firstName"`
- `"lastName"`  
- `"jobTitle"`
- `"dateOfBirth"`
- `"createdAt"`
- `"updatedAt"`

## Kiểm tra kết quả

Chạy query này trong Supabase để verify:

```sql
SELECT 
  id, 
  email, 
  "firstName", 
  "lastName", 
  status, 
  role, 
  department, 
  "jobTitle", 
  "createdAt", 
  "updatedAt" 
FROM users;
```

Nếu query này chạy thành công mà không có lỗi, nghĩa là database schema đã được sửa đúng!

## Files đã được cập nhật

✅ `packages/shared/sql/create_users_table.sql` - Schema chính  
✅ `packages/shared/sql/fix_column_names.sql` - Script sửa lỗi  
✅ `apps/web/src/pages/api/users/index.ts` - API endpoint  

Bây giờ ứng dụng sẽ hoạt động bình thường!



