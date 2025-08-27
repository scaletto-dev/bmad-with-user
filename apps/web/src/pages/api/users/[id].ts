/**
 * API endpoint for individual user operations
 * GET /api/users/[id] - Get user by ID
 * PUT /api/users/[id] - Update user by ID  
 * DELETE /api/users/[id] - Delete user by ID
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { 
  getUserRepository,
  withApiValidation,
  createSuccessResponse,
  createErrorResponse,
  ERROR_CODES,
  HTTP_STATUS,
  ApiResponse,
  User,
  validateQueryParams,
  validateRequestBody,
  UserIdParamSchema,
  UpdateUserRequestSchema,
} from '@/shared';

/**
 * Handle GET /api/users/[id] - Get user by ID
 */
const handleGetUser = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<User>>
): Promise<void> => {
  // Normalize query parameters
  const normalizedQuery = Object.fromEntries(
    Object.entries(req.query).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value
    ])
  );
  
  // Validate path parameters
  const { id } = validateQueryParams(UserIdParamSchema, normalizedQuery);
  
  // Get user repository
  const userRepository = getUserRepository();
  
  // Fetch user by ID
  const result = await userRepository.findById(id);
  
  if (result.error) {
    const response = createErrorResponse(
      result.error.code,
      result.error.message,
      result.error.details,
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
  
  if (!result.data) {
    const response = createErrorResponse(
      ERROR_CODES.NOT_FOUND,
      'User not found',
      { userId: id },
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.NOT_FOUND).json(response);
  }
  
  const response = createSuccessResponse(result.data);
  res.status(HTTP_STATUS.OK).json(response);
};

/**
 * Handle PUT /api/users/[id] - Update user by ID
 */
const handleUpdateUser = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<User>>
): Promise<void> => {
  // Normalize query parameters
  const normalizedQuery = Object.fromEntries(
    Object.entries(req.query).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value
    ])
  );
  
  // Validate path parameters
  const { id } = validateQueryParams(UserIdParamSchema, normalizedQuery);
  
  // Validate request body
  const updateData = validateRequestBody(UpdateUserRequestSchema, {
    ...req.body,
    id, // Include ID from URL
  });
  
  // Get user repository
  const userRepository = getUserRepository();
  
  // Check if user exists
  const existingUser = await userRepository.findById(id);
  if (existingUser.error) {
    const response = createErrorResponse(
      existingUser.error.code,
      existingUser.error.message,
      existingUser.error.details,
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
  
  if (!existingUser.data) {
    const response = createErrorResponse(
      ERROR_CODES.NOT_FOUND,
      'User not found',
      { userId: id },
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.NOT_FOUND).json(response);
  }
  
  // Check for email conflicts if email is being updated
  if (updateData.email && updateData.email !== existingUser.data.email) {
    const emailExists = await userRepository.existsByEmail(updateData.email);
    if (emailExists.error) {
      const response = createErrorResponse(
        emailExists.error.code,
        emailExists.error.message,
        emailExists.error.details,
        req.headers['x-request-id'] as string
      );
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
    
    if (emailExists.data) {
      const response = createErrorResponse(
        ERROR_CODES.ALREADY_EXISTS,
        'User with this email already exists',
        { email: updateData.email },
        req.headers['x-request-id'] as string
      );
      return res.status(HTTP_STATUS.CONFLICT).json(response);
    }
  }
  
  // Remove ID from update data (it shouldn't be updated)
  const { id: _, ...userUpdateData } = updateData;
  
  // Update user
  const updateResult = await userRepository.update(id, userUpdateData);
  
  if (updateResult.error) {
    const response = createErrorResponse(
      updateResult.error.code,
      updateResult.error.message,
      updateResult.error.details,
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
  
  const response = createSuccessResponse(updateResult.data);
  res.status(HTTP_STATUS.OK).json(response);
};

/**
 * Handle DELETE /api/users/[id] - Delete user by ID
 */
const handleDeleteUser = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<null>>
): Promise<void> => {
  // Normalize query parameters
  const normalizedQuery = Object.fromEntries(
    Object.entries(req.query).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value
    ])
  );
  
  // Validate path parameters
  const { id } = validateQueryParams(UserIdParamSchema, normalizedQuery);
  
  // Get user repository
  const userRepository = getUserRepository();
  
  // Check if user exists
  const existingUser = await userRepository.findById(id);
  if (existingUser.error) {
    const response = createErrorResponse(
      existingUser.error.code,
      existingUser.error.message,
      existingUser.error.details,
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
  
  if (!existingUser.data) {
    const response = createErrorResponse(
      ERROR_CODES.NOT_FOUND,
      'User not found',
      { userId: id },
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.NOT_FOUND).json(response);
  }
  
  // Delete user
  const deleteResult = await userRepository.delete(id);
  
  if (deleteResult.error) {
    const response = createErrorResponse(
      deleteResult.error.code,
      deleteResult.error.message,
      deleteResult.error.details,
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
  
  // Return 204 No Content for successful deletion
  res.status(HTTP_STATUS.NO_CONTENT).end();
};

/**
 * Main API handler with method routing
 */
const handler = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<User | null>>
): Promise<void> => {
  switch (req.method) {
    case 'GET':
      return handleGetUser(req, res as NextApiResponse<ApiResponse<User>>);
    case 'PUT':
      return handleUpdateUser(req, res as NextApiResponse<ApiResponse<User>>);
    case 'DELETE':
      return handleDeleteUser(req, res as NextApiResponse<ApiResponse<null>>);
    default:
      const response = createErrorResponse(
        ERROR_CODES.METHOD_NOT_ALLOWED,
        `Method ${req.method} not allowed`,
        { allowedMethods: ['GET', 'PUT', 'DELETE'] },
        req.headers['x-request-id'] as string
      );
      res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
      res.status(HTTP_STATUS.BAD_REQUEST).json(response);
  }
};

export default withApiValidation(handler, {
  allowedMethods: ['GET', 'PUT', 'DELETE'],
  requireContentType: false, // Only PUT needs content type validation, handled internally
  operation: 'user-by-id-endpoint',
});
