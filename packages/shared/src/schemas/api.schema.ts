/**
 * API validation schemas using Zod
 */

import { z } from 'zod';
import {
  createUserRequestSchema as BaseCreateUserRequestSchema,
  updateUserRequestSchema as BaseUpdateUserRequestSchema,
} from './user.schema';

/**
 * User-related schemas
 */
// Re-export from shared user schema to ensure single source of truth
export const createUserRequestSchema = BaseCreateUserRequestSchema;

export const updateUserRequestSchema = BaseUpdateUserRequestSchema;

// API query params accept strings from URL and coerce to numbers
export const apiUserQueryParamsSchema = z.object({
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
export type CreateUserRequest = z.infer<typeof createUserRequestSchema>;
export type UpdateUserRequest = z.infer<typeof updateUserRequestSchema>;
export type UserQueryParams = z.infer<typeof apiUserQueryParamsSchema>;
export type UserIdParam = z.infer<typeof UserIdParamSchema>;
export type PaginationParams = z.infer<typeof PaginationParamsSchema>;
export type SortParams = z.infer<typeof SortParamsSchema>;
export type SearchParams = z.infer<typeof SearchParamsSchema>;
