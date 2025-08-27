/**
 * API validation schemas using Zod
 */

import { z } from 'zod';

/**
 * User-related schemas
 */
export const CreateUserRequestSchema = z.object({
  email: z.string().email('Invalid email format'),
  firstName: z.string().min(1, 'First name is required').max(100, 'First name too long'),
  lastName: z.string().min(1, 'Last name is required').max(100, 'Last name too long'),
  phone: z.string().optional(),
  avatar: z.string().url('Invalid avatar URL').optional(),
  status: z.enum(['active', 'inactive', 'suspended']).default('active'),
  role: z.string().min(1, 'Role is required').max(50, 'Role too long').default('user'),
  department: z.string().max(100, 'Department name too long').optional(),
  jobTitle: z.string().max(100, 'Job title too long').optional(),
  dateOfBirth: z.coerce.date().optional(),
  address: z.string().max(255, 'Address too long').optional(),
  city: z.string().max(100, 'City name too long').optional(),
  country: z.string().max(100, 'Country name too long').optional(),
  notes: z.string().max(1000, 'Notes too long').optional(),
});

export const UpdateUserRequestSchema = CreateUserRequestSchema.partial().extend({
  id: z.string().uuid('Invalid user ID format'),
});

export const ApiUserQueryParamsSchema = z.object({
  page: z.coerce.number().int().min(1, 'Page must be at least 1').default(1),
  pageSize: z.coerce.number().int().min(1).max(100, 'Page size must be between 1 and 100').default(25),
  search: z.string().max(255, 'Search term too long').optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  sortBy: z.string().max(50, 'Sort field too long').default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const UserIdParamSchema = z.object({
  id: z.string().uuid('Invalid user ID format'),
});

/**
 * Common API schemas
 */
export const PaginationParamsSchema = z.object({
  page: z.coerce.number().int().min(1, 'Page must be at least 1').default(1),
  pageSize: z.coerce.number().int().min(1).max(100, 'Page size must be between 1 and 100').default(25),
});

export const SortParamsSchema = z.object({
  sortBy: z.string().max(50, 'Sort field too long').optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const SearchParamsSchema = z.object({
  search: z.string().max(255, 'Search term too long').optional(),
});

/**
 * Schema type inference
 */
export type CreateUserRequest = z.infer<typeof CreateUserRequestSchema>;
export type UpdateUserRequest = z.infer<typeof UpdateUserRequestSchema>;
export type UserQueryParams = z.infer<typeof UserQueryParamsSchema>;
export type UserIdParam = z.infer<typeof UserIdParamSchema>;
export type PaginationParams = z.infer<typeof PaginationParamsSchema>;
export type SortParams = z.infer<typeof SortParamsSchema>;
export type SearchParams = z.infer<typeof SearchParamsSchema>;
