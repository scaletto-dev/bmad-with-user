/**
 * Database-specific types for Supabase integration
 */

import type { User } from './user.types';

/**
 * Database row type (what comes from database)
 */
export type DatabaseUser = User;

/**
 * Database insert type (what we send to database for INSERT)
 */
export type DatabaseUserInsert = Omit<User, 'id' | 'createdAt' | 'updatedAt'>;

/**
 * Database update type (what we send to database for UPDATE)
 */
export type DatabaseUserUpdate = Partial<Omit<User, 'id' | 'createdAt' | 'updatedAt'>>;

/**
 * Supabase query response types
 */
export interface SupabaseResponse<T> {
  data: T | null;
  error: SupabaseError | null;
  count?: number | null;
  status: number;
  statusText: string;
}

/**
 * Supabase error type
 */
export interface SupabaseError {
  message: string;
  details: string;
  hint: string;
  code: string;
}

/**
 * Database query options
 */
export interface QueryOptions {
  limit?: number;
  offset?: number;
  orderBy?: {
    column: keyof User;
    ascending?: boolean;
  };
  filters?: {
    column: keyof User;
    operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'ilike' | 'in';
    value: any;
  }[];
}

/**
 * Pagination result
 */
export interface PaginatedResult<T> {
  data: T[];
  count: number;
  hasMore: boolean;
  page: number;
  pageSize: number;
}

/**
 * Database connection status
 */
export interface ConnectionStatus {
  connected: boolean;
  lastChecked: Date;
  error?: string;
}

/**
 * User query filters
 */
export interface UserFilters {
  status?: User['status'];
  role?: string;
  department?: string;
  search?: string; // Search in firstName, lastName, email
}

/**
 * User sort options
 */
export interface UserSortOptions {
  field: keyof User;
  direction: 'asc' | 'desc';
}



