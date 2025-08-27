/**
 * Repository pattern types for data access layer
 */

/**
 * Base query options for repository methods
 */
export interface BaseQueryOptions {
  /**
   * Pagination options
   */
  page?: number;
  pageSize?: number;
}

/**
 * Sorting options
 */
export interface SortOptions {
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * User repository query options
 */
export interface UserQueryOptions extends BaseQueryOptions, SortOptions {
  /**
   * Search by name or email
   */
  search?: string;
  
  /**
   * Filter by user status
   */
  status?: 'active' | 'inactive' | 'suspended';
}

/**
 * Repository method return types
 */
export interface RepositoryResult<T> {
  data: T;
  error: null;
}

export interface RepositoryError {
  data: null;
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
}

export type RepositoryResponse<T> = RepositoryResult<T> | RepositoryError;

/**
 * Paginated repository result
 */
export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
