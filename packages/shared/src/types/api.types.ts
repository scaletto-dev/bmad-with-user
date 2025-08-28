/**
 * Standardized error response format for all API endpoints
 */
export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    timestamp: string;
    requestId: string;
  };
}

/**
 * Validation error response with field-specific details
 */
export interface ValidationErrorResponse {
  error: {
    code: string;
    message: string;
    details: Record<string, string[]>;
    timestamp: string;
    requestId: string;
  };
}

/**
 * Generic success response format
 */
export interface SuccessResponse<T = any> {
  data: T;
  message?: string;
  timestamp: string;
}

/**
 * Pagination parameters for list endpoints
 */
export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Search and filter parameters
 */
export interface SearchParams {
  search?: string;
  status?: string;
}

/**
 * Combined query parameters for user list endpoint
 */
export interface UserQueryParams extends PaginationParams, SearchParams {}

/**
 * Health check response
 */
export interface HealthResponse {
  status: string;
  timestamp: string;
  version: string;
  environment: string;
}



