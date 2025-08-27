/**
 * Health check endpoint
 * GET /api/health - Check API and database health
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { 
  withApiValidation,
  createSuccessResponse,
  createErrorResponse,
  ERROR_CODES,
  HTTP_STATUS,
  ApiResponse,
  DatabaseUtils,
} from '@/shared';

interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  services: {
    database: {
      status: 'up' | 'down';
      responseTime?: number;
    };
    api: {
      status: 'up';
      version: string;
    };
  };
}

/**
 * Handle GET /api/health - Health check
 */
const handleHealthCheck = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<HealthResponse>>
): Promise<void> => {
  const startTime = Date.now();
  
  // Check database connectivity
  let databaseStatus: 'up' | 'down' = 'down';
  let databaseResponseTime: number | undefined;
  
  try {
    const dbCheckStart = Date.now();
    const isConnected = await DatabaseUtils.isConnected();
    databaseResponseTime = Date.now() - dbCheckStart;
    databaseStatus = isConnected ? 'up' : 'down';
  } catch (error) {
    console.error('Health check database error:', error);
    databaseStatus = 'down';
  }
  
  // Determine overall health status
  let overallStatus: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
  
  if (databaseStatus === 'down') {
    overallStatus = 'unhealthy';
  } else if (databaseResponseTime && databaseResponseTime > 1000) {
    overallStatus = 'degraded';
  }
  
  const healthResponse: HealthResponse = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    services: {
      database: {
        status: databaseStatus,
        responseTime: databaseResponseTime,
      },
      api: {
        status: 'up',
        version: process.env.npm_package_version || '1.0.0',
      },
    },
  };
  
  const response = createSuccessResponse(healthResponse);
  
  // Set appropriate HTTP status based on health
  const httpStatus = overallStatus === 'unhealthy' 
    ? HTTP_STATUS.SERVICE_UNAVAILABLE 
    : HTTP_STATUS.OK;
    
  res.status(httpStatus).json(response);
};

/**
 * Main API handler
 */
const handler = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<HealthResponse>>
): Promise<void> => {
  if (req.method === 'GET') {
    return handleHealthCheck(req, res);
  }
  
  const response = createErrorResponse(
    ERROR_CODES.METHOD_NOT_ALLOWED,
    `Method ${req.method} not allowed`,
    { allowedMethods: ['GET'] },
    req.headers['x-request-id'] as string
  );
  res.setHeader('Allow', ['GET']);
  res.status(HTTP_STATUS.BAD_REQUEST).json(response);
};

export default withApiValidation(handler, {
  allowedMethods: ['GET'],
  requireContentType: false,
  operation: 'health-check',
});