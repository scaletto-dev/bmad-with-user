import type { NextApiRequest, NextApiResponse } from 'next';
import { 
  getUserRepository,
  withApiValidation,
  createSuccessResponse,
  createErrorResponse,
  ERROR_CODES,
  HTTP_STATUS,
  ApiResponse,
  UserListResponse,
  User,
  validateQueryParams,
  validateRequestBody,
  ApiUserQueryParamsSchema,
  CreateUserRequestSchema,
} from '@/shared';

/**
 * Handle GET /api/users - List users with pagination and filtering
 */
const handleGetUsers = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<UserListResponse>>
): Promise<void> => {
  // Normalize query parameters (Next.js query can be string | string[])
  const normalizedQuery = Object.fromEntries(
    Object.entries(req.query).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value
    ])
  );
  
  // Validate query parameters
  const queryParams = validateQueryParams(ApiUserQueryParamsSchema, normalizedQuery);
  
  // Get user repository
  const userRepository = getUserRepository();
  
  // Fetch users using repository
  const result = await userRepository.findMany(queryParams);
  
  if (result.error) {
    const response = createErrorResponse(
      result.error.code,
      result.error.message,
      result.error.details,
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
  
  // Transform repository result to API response format
  const userListResponse: UserListResponse = {
    users: result.data.items,
    total: result.data.total,
    page: result.data.page,
    pageSize: result.data.pageSize,
  };
  
  const response = createSuccessResponse(userListResponse);
  res.status(HTTP_STATUS.OK).json(response);
};

/**
 * Handle POST /api/users - Create a new user
 */
const handlePostUser = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<User>>
): Promise<void> => {
  // Validate request body
  const userData = validateRequestBody(CreateUserRequestSchema, req.body);
  
  // Get user repository
  const userRepository = getUserRepository();
  
  // Check if user already exists
  const existsResult = await userRepository.existsByEmail(userData.email);
  if (existsResult.error) {
    const response = createErrorResponse(
      existsResult.error.code,
      existsResult.error.message,
      existsResult.error.details,
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
  
  if (existsResult.data) {
    const response = createErrorResponse(
      ERROR_CODES.ALREADY_EXISTS,
      'User with this email already exists',
      { email: userData.email },
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.CONFLICT).json(response);
  }
  
  // Create new user
  const createResult = await userRepository.create(userData);
  
  if (createResult.error) {
    const response = createErrorResponse(
      createResult.error.code,
      createResult.error.message,
      createResult.error.details,
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
  
  const response = createSuccessResponse(createResult.data);
  res.status(HTTP_STATUS.CREATED).json(response);
};

/**
 * Main API handler with method routing
 */
const handler = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<UserListResponse | User>>
): Promise<void> => {
  switch (req.method) {
    case 'GET':
      return handleGetUsers(req, res as NextApiResponse<ApiResponse<UserListResponse>>);
    case 'POST':
      return handlePostUser(req, res as NextApiResponse<ApiResponse<User>>);
    default:
      const response = createErrorResponse(
        ERROR_CODES.METHOD_NOT_ALLOWED,
        `Method ${req.method} not allowed`,
        { allowedMethods: ['GET', 'POST'] },
        req.headers['x-request-id'] as string
      );
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(HTTP_STATUS.BAD_REQUEST).json(response);
  }
};

export default withApiValidation(handler, {
  allowedMethods: ['GET', 'POST'],
  requireContentType: false, // GET doesn't need content type validation
  operation: 'users-endpoint',
});