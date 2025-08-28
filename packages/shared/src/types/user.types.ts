/**
 * User entity with comprehensive profile information for administrative management
 */
export interface User {
  id: string;                     // UUID primary identifier
  email: string;                  // Unique email, required
  firstName: string;              // Required
  lastName: string;               // Required
  phone?: string;                 // Optional contact
  avatar?: string;                // Optional profile image URL
  status: 'active' | 'inactive' | 'suspended';  // User status
  role: string;                   // User role/type
  department?: string;            // Optional organizational info
  jobTitle?: string;              // Optional position
  dateOfBirth?: Date;             // Optional demographics
  address?: string;               // Optional location info
  city?: string;
  country?: string;
  notes?: string;                 // Optional admin notes
  createdAt: Date;                // Auto-generated timestamp
  updatedAt: Date;                // Auto-generated timestamp
}

/**
 * Request payload for creating a new user
 */
export interface CreateUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  status?: 'active' | 'inactive' | 'suspended';
  role?: string;
  department?: string;
  jobTitle?: string;
  dateOfBirth?: string; // YYYY-MM-DD string per story; BE converts as needed
  address?: string;
  city?: string;
  country?: string;
  notes?: string;
}

/**
 * Request payload for updating an existing user
 */
export interface UpdateUserRequest extends Partial<CreateUserRequest> {
  id: string;
}

/**
 * Response format for paginated user list
 */
export interface UserListResponse {
  users: User[];
  total: number;
  page: number;
  pageSize: number;
}

/**
 * User status enumeration
 */
export type UserStatus = 'active' | 'inactive' | 'suspended';
