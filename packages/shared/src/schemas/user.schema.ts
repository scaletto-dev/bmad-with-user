import { z } from 'zod';
import { isValidPhoneNumber, isValidDateOfBirth } from '../utils';

/**
 * User status validation schema
 */
export const userStatusSchema = z.enum(['active', 'inactive', 'suspended']);

/**
 * User entity validation schema
 */
export const userSchema = z.object({
  id: z.string().uuid('Invalid user ID format'),
  email: z.string().trim().toLowerCase().email('Invalid email format'),
  firstName: z.string().trim().min(1, 'First name is required').max(100, 'First name too long'),
  lastName: z.string().trim().min(1, 'Last name is required').max(100, 'Last name too long'),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || isValidPhoneNumber(val), { message: 'Invalid phone number format' }),
  avatar: z.string().trim().url('Invalid avatar URL').optional(),
  status: userStatusSchema.default('active'),
  role: z.string().trim().min(1, 'Role is required').max(50, 'Role too long'),
  department: z.string().trim().max(100, 'Department name too long').optional(),
  jobTitle: z.string().trim().max(100, 'Job title too long').optional(),
  dateOfBirth: z.date().optional(),
  address: z.string().trim().max(255, 'Address too long').optional(),
  city: z.string().trim().max(100, 'City name too long').optional(),
  country: z.string().trim().max(100, 'Country name too long').optional(),
  notes: z.string().trim().max(1000, 'Notes too long').optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

/**
 * Create user request validation schema
 */
export const createUserRequestSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email format'),
  firstName: z.string().trim().min(1, 'First name is required').max(100, 'First name too long'),
  lastName: z.string().trim().min(1, 'Last name is required').max(100, 'Last name too long'),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || isValidPhoneNumber(val), { message: 'Invalid phone number format' }),
  avatar: z.string().trim().url('Invalid avatar URL').optional(),
  status: userStatusSchema.optional().default('active'),
  role: z.string().trim().min(1, 'Role is required').max(50, 'Role too long').default('user'),
  department: z.string().trim().max(100, 'Department name too long').optional(),
  jobTitle: z.string().trim().max(100, 'Job title too long').optional(),
  dateOfBirth: z
    .string()
    .optional()
    .refine((val) => {
      if (!val) return true;
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(val)) return false;
      const date = new Date(val);
      return !isNaN(date.getTime()) && isValidDateOfBirth(date);
    }, { message: 'Invalid date format. Expected YYYY-MM-DD' }),
  address: z.string().trim().max(255, 'Address too long').optional(),
  city: z.string().trim().max(100, 'City name too long').optional(),
  country: z.string().trim().max(100, 'Country name too long').optional(),
  notes: z.string().trim().max(1000, 'Notes too long').optional(),
});

/**
 * Update user request validation schema
 */
export const updateUserRequestSchema = createUserRequestSchema.partial().extend({
  id: z.string().uuid('Invalid user ID format'),
});

/**
 * User query parameters validation schema
 */
export const userQueryParamsSchema = z.object({
  page: z.number().int().positive().optional().default(1),
  pageSize: z.number().int().positive().max(100).optional().default(25),
  search: z.string().optional(),
  status: userStatusSchema.optional(),
  sortBy: z.string().optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

// Export inferred types
export type UserSchemaType = z.infer<typeof userSchema>;
export type CreateUserRequestType = z.infer<typeof createUserRequestSchema>;
export type UpdateUserRequestType = z.infer<typeof updateUserRequestSchema>;
export type UserQueryParamsType = z.infer<typeof userQueryParamsSchema>;
