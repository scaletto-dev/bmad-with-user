/**
 * API response formatting utilities
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * Standard API response interface
 */
export interface ApiResponse<T = any> {
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
    timestamp: string;
    requestId: string;
  };
}

/**
 * HTTP status code constants
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

/**
 * Standard error codes
 */
export const ERROR_CODES = {
  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',
  
  // Resource errors
  NOT_FOUND: 'NOT_FOUND',
  ALREADY_EXISTS: 'ALREADY_EXISTS',
  DUPLICATE_ENTRY: 'DUPLICATE_ENTRY',
  
  // Permission errors
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  
  // Server errors
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
  
  // Method errors
  METHOD_NOT_ALLOWED: 'METHOD_NOT_ALLOWED',
  UNSUPPORTED_MEDIA_TYPE: 'UNSUPPORTED_MEDIA_TYPE',
} as const;

/**
 * Create a successful API response
 */
export const createSuccessResponse = <T>(data: T): ApiResponse<T> => {
  return {
    data,
  };
};

/**
 * Create an error API response
 */
export const createErrorResponse = (
  code: string,
  message: string,
  details?: Record<string, any>,
  requestId?: string
): ApiResponse => {
  return {
    error: {
      code,
      message,
      details,
      timestamp: new Date().toISOString(),
      requestId: requestId || uuidv4(),
    },
  };
};

/**
 * Create a validation error response
 */
export const createValidationErrorResponse = (
  errors: Record<string, string[]>,
  requestId?: string
): ApiResponse => {
  return createErrorResponse(
    ERROR_CODES.VALIDATION_ERROR,
    'Validation failed',
    { validation: errors },
    requestId
  );
};

/**
 * API response utilities
 */
export const ApiResponseUtils = {
  /**
   * Check if response is successful
   */
  isSuccess: <T>(response: ApiResponse<T>): response is ApiResponse<T> & { data: T } => {
    return !response.error && response.data !== undefined;
  },

  /**
   * Check if response is an error
   */
  isError: (response: ApiResponse): response is ApiResponse & { error: NonNullable<ApiResponse['error']> } => {
    return !!response.error;
  },

  /**
   * Get error message from response
   */
  getErrorMessage: (response: ApiResponse): string => {
    return response.error?.message || 'Unknown error occurred';
  },

  /**
   * Get error code from response
   */
  getErrorCode: (response: ApiResponse): string => {
    return response.error?.code || 'UNKNOWN_ERROR';
  },

  /**
   * Get request ID from response
   */
  getRequestId: (response: ApiResponse): string => {
    return response.error?.requestId || 'unknown';
  },
};

/**
 * HTTP status code mapping for common error types
 */
export const getHttpStatusForError = (errorCode: string): number => {
  switch (errorCode) {
    case ERROR_CODES.VALIDATION_ERROR:
    case ERROR_CODES.INVALID_INPUT:
    case ERROR_CODES.MISSING_REQUIRED_FIELD:
      return HTTP_STATUS.BAD_REQUEST;
    
    case ERROR_CODES.NOT_FOUND:
      return HTTP_STATUS.NOT_FOUND;
    
    case ERROR_CODES.ALREADY_EXISTS:
    case ERROR_CODES.DUPLICATE_ENTRY:
      return HTTP_STATUS.CONFLICT;
    
    case ERROR_CODES.UNAUTHORIZED:
      return HTTP_STATUS.UNAUTHORIZED;
    
    case ERROR_CODES.FORBIDDEN:
      return HTTP_STATUS.FORBIDDEN;
    
    case ERROR_CODES.METHOD_NOT_ALLOWED:
      return HTTP_STATUS.BAD_REQUEST;
    
    case ERROR_CODES.UNSUPPORTED_MEDIA_TYPE:
      return HTTP_STATUS.UNPROCESSABLE_ENTITY;
    
    case ERROR_CODES.DATABASE_ERROR:
    case ERROR_CODES.EXTERNAL_SERVICE_ERROR:
    case ERROR_CODES.INTERNAL_SERVER_ERROR:
    default:
      return HTTP_STATUS.INTERNAL_SERVER_ERROR;
  }
};
