# Coding Standards

This document defines the coding standards and conventions for the User Management Web Application to ensure consistency and maintainability across the codebase.

## General Principles

- **Code Quality First:** Write clean, readable, and maintainable code
- **TypeScript Everywhere:** Use TypeScript for all JavaScript code
- **Consistency:** Follow established patterns throughout the codebase
- **Documentation:** Code should be self-documenting with meaningful names
- **Testing:** Write testable code with clear separation of concerns

## File and Directory Naming

- **Files:** Use kebab-case for file names (`user-form.tsx`, `api-client.ts`)
- **Directories:** Use kebab-case for directory names (`user-management`, `shared-types`)
- **Components:** Use PascalCase for React component files (`UserTable.tsx`, `FormInput.tsx`)
- **Types:** Use PascalCase for TypeScript interface files (`User.types.ts`)

## TypeScript Standards

### Variable and Function Naming

```typescript
// Variables and functions: camelCase
const userCount = 10;
const isActive = true;
const handleUserSubmit = () => {};

// Constants: SCREAMING_SNAKE_CASE
const MAX_USERS_PER_PAGE = 50;
const API_BASE_URL = 'http://localhost:3000/api';

// Types and Interfaces: PascalCase
interface User {
  id: string;
  email: string;
}

type UserStatus = 'active' | 'inactive' | 'suspended';
```

### Function Definitions

- Use arrow functions for most cases: `const functionName = () => {}`
- Use async/await instead of promises: `const fetchUsers = async () => {}`
- Event handlers should be prefixed with "handle": `handleClick`, `handleSubmit`

### Import/Export Standards

```typescript
// Named imports on separate lines
import {
  User,
  UserStatus,
  CreateUserRequest
} from '@/shared/types';

// Default imports
import UserTable from '@/components/UserTable';

// Export interfaces and types
export interface User {
  // ...
}

export type { UserStatus };
```

## React Component Standards

### Component Structure

```typescript
import React from 'react';
import { User } from '@/shared/types';

interface UserTableProps {
  users: User[];
  loading: boolean;
  onEdit: (user: User) => void;
  onDelete: (id: string) => void;
}

const UserTable: React.FC<UserTableProps> = ({
  users,
  loading,
  onEdit,
  onDelete
}) => {
  // Early returns for loading/error states
  if (loading) {
    return <div>Loading...</div>;
  }

  if (users.length === 0) {
    return <div>No users found</div>;
  }

  return (
    <div className="user-table">
      {/* Component JSX */}
    </div>
  );
};

export default UserTable;
```

### Props and State

- Always define TypeScript interfaces for props
- Use destructuring for props
- Prefer controlled components over uncontrolled
- Use React hooks appropriately (`useState`, `useEffect`, `useCallback`)

## API and Backend Standards

### API Routes

```typescript
// File: /api/users/index.ts
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  switch (req.method) {
    case 'GET':
      return handleGetUsers(req, res);
    case 'POST':
      return handleCreateUser(req, res);
    default:
      return res.status(405).json({ 
        error: { 
          code: 'METHOD_NOT_ALLOWED',
          message: 'Method not allowed' 
        } 
      });
  }
}
```

### Error Handling

```typescript
// Standardized error response format
interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    timestamp: string;
    requestId: string;
  };
}

// Error handling pattern
try {
  const user = await userRepository.findById(id);
  if (!user) {
    return res.status(404).json({
      error: {
        code: 'USER_NOT_FOUND',
        message: 'User not found',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id']
      }
    });
  }
} catch (error) {
  return res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Internal server error',
      timestamp: new Date().toISOString(),
      requestId: req.headers['x-request-id']
    }
  });
}
```

## Validation Standards

### Shared Validation Schemas

```typescript
// Use Zod for validation schemas
import { z } from 'zod';

export const UserSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email format'),
  phone: z.string().optional(),
  status: z.enum(['active', 'inactive', 'suspended']).default('active')
});

export type User = z.infer<typeof UserSchema>;
```

## CSS and Styling Standards

### Tailwind CSS Usage

```typescript
// Use consistent Tailwind patterns
const buttonClasses = {
  base: 'px-4 py-2 rounded-md font-medium transition-colors',
  primary: 'bg-blue-600 text-white hover:bg-blue-700',
  secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
  danger: 'bg-red-600 text-white hover:bg-red-700'
};

// Conditional classes
const getButtonClasses = (variant: 'primary' | 'secondary' | 'danger') => 
  `${buttonClasses.base} ${buttonClasses[variant]}`;
```

## Testing Standards

### Unit Test Structure

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import UserForm from './UserForm';

describe('UserForm', () => {
  it('should render all form fields', () => {
    render(<UserForm onSubmit={jest.fn()} />);
    
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });

  it('should call onSubmit with form data', async () => {
    const mockSubmit = jest.fn();
    render(<UserForm onSubmit={mockSubmit} />);
    
    await userEvent.type(screen.getByLabelText(/first name/i), 'John');
    await userEvent.type(screen.getByLabelText(/last name/i), 'Doe');
    await userEvent.type(screen.getByLabelText(/email/i), 'john@example.com');
    await userEvent.click(screen.getByRole('button', { name: /submit/i }));
    
    expect(mockSubmit).toHaveBeenCalledWith({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com'
    });
  });
});
```

## Documentation Standards

- Use JSDoc comments for complex functions
- Maintain README files for each major directory
- Document API endpoints with OpenAPI/Swagger
- Keep inline comments minimal and focused on "why" not "what"

## Git Commit Standards

```bash
# Commit message format
type(scope): description

# Examples
feat(user-form): add real-time validation
fix(api): handle user not found error
docs(readme): update setup instructions
test(user-table): add pagination tests
```

## Performance Guidelines

- Use React.memo() for expensive components
- Implement proper loading states
- Optimize database queries with appropriate indexes
- Use pagination for large datasets
- Implement caching where appropriate

## Security Guidelines

- Validate all user inputs on both client and server
- Use TypeScript for type safety
- Sanitize data before database operations
- Use environment variables for sensitive configuration
- Implement proper error handling without exposing internal details
