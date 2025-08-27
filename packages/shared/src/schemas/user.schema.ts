import { z } from 'zod';

/**
 * User status validation schema
 */
export const UserStatusSchema = z.enum(['active', 'inactive', 'suspended']);

/**
 * User entity validation schema
 */
export const UserSchema = z.object({
  id: z.string().uuid('Invalid user ID format'),
  email: z.string().email('Invalid email format'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
  avatar: z.string().url('Invalid avatar URL').optional(),
  status: UserStatusSchema.default('active'),
  role: z.string().min(1, 'Role is required'),
  department: z.string().optional(),
  jobTitle: z.string().optional(),
  dateOfBirth: z.date().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  notes: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

/**
 * Create user request validation schema
 */
export const CreateUserRequestSchema = z.object({
  email: z.string().email('Invalid email format'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
  avatar: z.string().url('Invalid avatar URL').optional(),
  status: UserStatusSchema.optional().default('active'),
  role: z.string().default('user'),
  department: z.string().optional(),
  jobTitle: z.string().optional(),
  dateOfBirth: z.string().optional().refine((val) => {
    if (!val) return true; // Optional field
    // Check if it's a valid date string (YYYY-MM-DD format)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(val)) return false;
    // Check if it's a valid date
    const date = new Date(val);
    return !isNaN(date.getTime());
  }, { message: 'Invalid date format. Expected YYYY-MM-DD' }),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  notes: z.string().optional(),
});

/**
 * Update user request validation schema
 */
export const UpdateUserRequestSchema = CreateUserRequestSchema.partial().extend({
  id: z.string().uuid('Invalid user ID format'),
});

/**
 * User query parameters validation schema
 */
export const UserQueryParamsSchema = z.object({
  page: z.number().int().positive().optional().default(1),
  pageSize: z.number().int().positive().max(100).optional().default(25),
  search: z.string().optional(),
  status: UserStatusSchema.optional(),
  sortBy: z.string().optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

// Export inferred types
export type UserSchemaType = z.infer<typeof UserSchema>;
export type CreateUserRequestType = z.infer<typeof CreateUserRequestSchema>;
export type UpdateUserRequestType = z.infer<typeof UpdateUserRequestSchema>;
export type UserQueryParamsType = z.infer<typeof UserQueryParamsSchema>;
