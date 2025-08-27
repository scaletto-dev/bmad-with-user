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
  updateUserValidationSchema,
  validateRequestBody,
} from '@/shared';

/**
 * Validate UUID format
 */
const isValidUUID = (id: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
};

/**
 * Handle GET /api/users/[id] - Get user by ID
 */
const handleGetUser = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<User>>
): Promise<void> => {
  const { id } = req.query;
  
  // Validate ID parameter
  if (!id || typeof id !== 'string') {
    const response = createErrorResponse(
      ERROR_CODES.VALIDATION_ERROR,
      'User ID is required',
      { field: 'id', message: 'ID parameter is missing or invalid' },
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.BAD_REQUEST).json(response);
  }
  
  // Validate UUID format
  if (!isValidUUID(id)) {
    const response = createErrorResponse(
      ERROR_CODES.VALIDATION_ERROR,
      'Invalid user ID format',
      { field: 'id', message: 'ID must be a valid UUID' },
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.BAD_REQUEST).json(response);
  }
  
  // Get user repository
  const userRepository = getUserRepository();
  
  // Find user by ID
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
  
  // Check if user was found
  if (!result.data) {
    const response = createErrorResponse(
      ERROR_CODES.USER_NOT_FOUND,
      'User not found',
      { id },
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.NOT_FOUND).json(response);
  }
  
  const response = createSuccessResponse(result.data);
  res.status(HTTP_STATUS.OK).json(response);
};

/**
 * Handle DELETE /api/users/[id] - Delete user by ID
 */
const handleDeleteUser = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<{ deleted: boolean }>>
): Promise<void> => {
  const { id } = req.query;

  // Validate ID parameter
  if (!id || typeof id !== 'string') {
    const response = createErrorResponse(
      ERROR_CODES.VALIDATION_ERROR,
      'User ID is required',
      { field: 'id', message: 'ID parameter is missing or invalid' },
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.BAD_REQUEST).json(response);
  }

  // Validate UUID format
  if (!isValidUUID(id)) {
    const response = createErrorResponse(
      ERROR_CODES.VALIDATION_ERROR,
      'Invalid user ID format',
      { field: 'id', message: 'ID must be a valid UUID' },
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.BAD_REQUEST).json(response);
  }

  // Get user repository
  const userRepository = getUserRepository();

  // Ensure user exists before deleting
  const existingUserResult = await userRepository.findById(id);
  if (existingUserResult.error) {
    const response = createErrorResponse(
      existingUserResult.error.code,
      existingUserResult.error.message,
      existingUserResult.error.details,
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }

  if (!existingUserResult.data) {
    const response = createErrorResponse(
      ERROR_CODES.USER_NOT_FOUND,
      'User not found',
      { id },
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.NOT_FOUND).json(response);
  }

  // Perform deletion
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

  const response = createSuccessResponse({ deleted: true });
  res.status(HTTP_STATUS.OK).json(response);
};

/**
 * Handle PUT /api/users/[id] - Update user by ID
 */
const handlePutUser = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<User>>
): Promise<void> => {
  const { id } = req.query;
  
  // Validate ID parameter
  if (!id || typeof id !== 'string') {
    const response = createErrorResponse(
      ERROR_CODES.VALIDATION_ERROR,
      'User ID is required',
      { field: 'id', message: 'ID parameter is missing or invalid' },
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.BAD_REQUEST).json(response);
  }
  
  // Validate UUID format
  if (!isValidUUID(id)) {
    const response = createErrorResponse(
      ERROR_CODES.VALIDATION_ERROR,
      'Invalid user ID format',
      { field: 'id', message: 'ID must be a valid UUID' },
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.BAD_REQUEST).json(response);
  }
  
  // Validate request body
  const updateData = validateRequestBody(updateUserValidationSchema, { ...req.body, id });
  
  // Get user repository
  const userRepository = getUserRepository();
  
  // Check if user exists
  const existingUserResult = await userRepository.findById(id);
  if (existingUserResult.error) {
    const response = createErrorResponse(
      existingUserResult.error.code,
      existingUserResult.error.message,
      existingUserResult.error.details,
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
  
  if (!existingUserResult.data) {
    const response = createErrorResponse(
      ERROR_CODES.USER_NOT_FOUND,
      'User not found',
      { id },
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.NOT_FOUND).json(response);
  }
  
  // Check email uniqueness if email is being updated
  if (updateData.email && updateData.email !== existingUserResult.data.email) {
    const emailExistsResult = await userRepository.existsByEmail(updateData.email);
    if (emailExistsResult.error) {
      const response = createErrorResponse(
        emailExistsResult.error.code,
        emailExistsResult.error.message,
        emailExistsResult.error.details,
        req.headers['x-request-id'] as string
      );
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
    
    if (emailExistsResult.data) {
      const response = createErrorResponse(
        ERROR_CODES.EMAIL_ALREADY_EXISTS,
        'Email address already exists',
        { email: updateData.email },
        req.headers['x-request-id'] as string
      );
      return res.status(HTTP_STATUS.CONFLICT).json(response);
    }
  }
  
  // Remove id and audit fields from update data since they should not be manually updated
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _userId, createdAt, updatedAt, ...userUpdateData } = updateData as {
    id: string;
    createdAt?: Date;
    updatedAt?: Date;
  } & Record<string, unknown>;
  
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
 * Main API handler with method routing
 */
const handler = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<User>>
): Promise<void> => {
  switch (req.method) {
    case 'GET':
      return handleGetUser(req, res);
    case 'PUT':
      return handlePutUser(req, res);
    case 'DELETE':
      // Cast response type to match delete handler's response shape
      return handleDeleteUser(req, res as unknown as NextApiResponse<ApiResponse<{ deleted: boolean }>>);
    default:
      const response = createErrorResponse(
        ERROR_CODES.METHOD_NOT_ALLOWED,
        `Method ${req.method} not allowed`,
        { allowedMethods: ['GET', 'PUT', 'DELETE'] },
        req.headers['x-request-id'] as string
      );
      res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
      res.status(HTTP_STATUS.METHOD_NOT_ALLOWED).json(response);
  }
};

export default withApiValidation(handler, {
  allowedMethods: ['GET', 'PUT', 'DELETE'],
  requireContentType: false, // GET doesn't need content type, PUT will be validated by body validation
  operation: 'user-by-id-endpoint',
});