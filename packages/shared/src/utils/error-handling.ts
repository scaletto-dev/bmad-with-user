/**
 * Error handling utilities for API routes
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { ZodError } from 'zod';
import { 
  createErrorResponse, 
  createValidationErrorResponse, 
  getHttpStatusForError,
  ERROR_CODES,
  HTTP_STATUS,
  ApiResponse 
} from './api-response';

/**
 * Standard error handler for API routes
 */
export const handleApiError = (
  error: unknown,
  req: NextApiRequest,
  res: NextApiResponse,
  operation?: string
): void => {
  const requestId = req.headers['x-request-id'] as string || generateRequestId();

  console.error(`API Error [${operation || 'unknown'}]:`, {
    error,
    requestId,
    method: req.method,
    url: req.url,
    timestamp: new Date().toISOString(),
  });

  let response: ApiResponse;
  let statusCode: number;

  if (error instanceof ZodError) {
    // Validation error
    const validationErrors: Record<string, string[]> = {};
    error.errors.forEach((err) => {
      const path = err.path.join('.');
      if (!validationErrors[path]) {
        validationErrors[path] = [];
      }
      validationErrors[path].push(err.message);
    });

    response = createValidationErrorResponse(validationErrors, requestId);
    statusCode = HTTP_STATUS.BAD_REQUEST;
  } else if (error instanceof Error) {
    // Known error types
    const errorMessage = error.message.toLowerCase();
    
    if (errorMessage.includes('not found')) {
      response = createErrorResponse(
        ERROR_CODES.NOT_FOUND,
        'Resource not found',
        undefined,
        requestId
      );
      statusCode = HTTP_STATUS.NOT_FOUND;
    } else if (errorMessage.includes('duplicate') || errorMessage.includes('already exists')) {
      response = createErrorResponse(
        ERROR_CODES.DUPLICATE_ENTRY,
        'Resource already exists',
        undefined,
        requestId
      );
      statusCode = HTTP_STATUS.CONFLICT;
    } else if (errorMessage.includes('unauthorized')) {
      response = createErrorResponse(
        ERROR_CODES.UNAUTHORIZED,
        'Unauthorized access',
        undefined,
        requestId
      );
      statusCode = HTTP_STATUS.UNAUTHORIZED;
    } else if (errorMessage.includes('forbidden')) {
      response = createErrorResponse(
        ERROR_CODES.FORBIDDEN,
        'Access forbidden',
        undefined,
        requestId
      );
      statusCode = HTTP_STATUS.FORBIDDEN;
    } else {
      // Generic error
      response = createErrorResponse(
        ERROR_CODES.INTERNAL_SERVER_ERROR,
        'An unexpected error occurred',
        { originalMessage: error.message },
        requestId
      );
      statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
    }
  } else {
    // Unknown error type
    response = createErrorResponse(
      ERROR_CODES.INTERNAL_SERVER_ERROR,
      'An unexpected error occurred',
      { error: String(error) },
      requestId
    );
    statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  }

  res.status(statusCode).json(response);
};

/**
 * Validate request method
 */
export const validateMethod = (
  req: NextApiRequest,
  res: NextApiResponse,
  allowedMethods: string[]
): boolean => {
  if (!req.method || !allowedMethods.includes(req.method)) {
    const response = createErrorResponse(
      ERROR_CODES.METHOD_NOT_ALLOWED,
      `Method ${req.method} not allowed. Allowed methods: ${allowedMethods.join(', ')}`,
      { allowedMethods },
      req.headers['x-request-id'] as string
    );
    
    res.setHeader('Allow', allowedMethods.join(', '));
    res.status(HTTP_STATUS.BAD_REQUEST).json(response);
    return false;
  }
  
  return true;
};

/**
 * Validate content type
 */
export const validateContentType = (
  req: NextApiRequest,
  res: NextApiResponse,
  expectedType: string = 'application/json'
): boolean => {
  const contentType = req.headers['content-type'];
  
  if (req.method === 'POST' || req.method === 'PUT') {
    if (!contentType || !contentType.includes(expectedType)) {
      const response = createErrorResponse(
        ERROR_CODES.UNSUPPORTED_MEDIA_TYPE,
        `Unsupported media type. Expected: ${expectedType}`,
        { receivedType: contentType, expectedType },
        req.headers['x-request-id'] as string
      );
      
      res.status(HTTP_STATUS.UNPROCESSABLE_ENTITY).json(response);
      return false;
    }
  }
  
  return true;
};

/**
 * Generate unique request ID
 */
export const generateRequestId = (): string => {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Add request ID to request headers if not present
 */
export const ensureRequestId = (req: NextApiRequest): string => {
  const existingId = req.headers['x-request-id'] as string;
  if (existingId) {
    return existingId;
  }
  
  const requestId = generateRequestId();
  req.headers['x-request-id'] = requestId;
  return requestId;
};

/**
 * Middleware wrapper for API routes with error handling
 */
export const withErrorHandling = (
  handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>,
  operation?: string
) => {
  return async (req: NextApiRequest, res: NextApiResponse): Promise<void> => {
    try {
      // Ensure request has an ID
      ensureRequestId(req);
      
      // Execute the handler
      await handler(req, res);
    } catch (error) {
      handleApiError(error, req, res, operation);
    }
  };
};

/**
 * Common API route setup with method and content type validation
 */
export const withApiValidation = (
  handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>,
  options: {
    allowedMethods: string[];
    requireContentType?: boolean;
    contentType?: string;
    operation?: string;
  }
) => {
  return withErrorHandling(async (req: NextApiRequest, res: NextApiResponse) => {
    // Validate HTTP method
    if (!validateMethod(req, res, options.allowedMethods)) {
      return;
    }
    
    // Validate content type if required
    if (options.requireContentType && !validateContentType(req, res, options.contentType)) {
      return;
    }
    
    // Execute the handler
    await handler(req, res);
  }, options.operation);
};
