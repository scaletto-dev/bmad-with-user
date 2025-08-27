# Data Models

### User

**Purpose:** Core entity representing a user in the system with comprehensive profile information for administrative management.

**Key Attributes:**
- id: string (UUID) - Primary identifier, auto-generated
- email: string - Unique email address, required for identification
- firstName: string - User's first name, required
- lastName: string - User's last name, required
- phone: string - Contact phone number, optional
- avatar: string - URL to profile image, optional
- status: 'active' | 'inactive' | 'suspended' - User status for filtering
- role: string - User role/type, configurable
- department: string - Organizational department, optional
- jobTitle: string - User's job position, optional
- dateOfBirth: Date - Birth date for demographics, optional
- address: string - Physical address, optional
- city: string - City location, optional
- country: string - Country location, optional
- notes: string - Administrative notes, optional

#### TypeScript Interface

```typescript
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  status: 'active' | 'inactive' | 'suspended';
  role: string;
  department?: string;
  jobTitle?: string;
  dateOfBirth?: Date;
  address?: string;
  city?: string;
  country?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  status?: 'active' | 'inactive' | 'suspended';
  role?: string;
  department?: string;
  jobTitle?: string;
  dateOfBirth?: Date;
  address?: string;
  city?: string;
  country?: string;
  notes?: string;
}

interface UpdateUserRequest extends Partial<CreateUserRequest> {
  id: string;
}

interface UserListResponse {
  users: User[];
  total: number;
  page: number;
  pageSize: number;
}
```

#### Relationships

- User has no direct relationships in MVP scope
- Future: User -> Department (many-to-one)
- Future: User -> Role (many-to-one)
- Future: User -> AuditLog (one-to-many)
