import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import {
  getUserRepository,
  withApiValidation,
  createErrorResponse,
  ERROR_CODES,
  HTTP_STATUS,
  validateQueryParams,
  formatDate,
  formatUserStatus,
} from '@/shared';

/**
 * Schema for CSV export query parameters
 */
const exportQueryParamsSchema = z.object({
  format: z.enum(['csv']).default('csv'),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  search: z.string().max(255, 'Search term too long').optional(),
});

/**
 * CSV header mapping for user fields
 */
const CSV_HEADERS = [
  'id',
  'email',
  'firstName',
  'lastName',
  'phone',
  'avatar',
  'status',
  'role',
  'department',
  'jobTitle',
  'dateOfBirth',
  'address',
  'city',
  'country',
  'notes'
];

/**
 * Escape CSV field value to handle special characters
 */
const escapeCsvField = (value: string | undefined | null): string => {
  if (value === undefined || value === null) return '';

  const stringValue = String(value);

  // If value contains comma, quote, or newline, wrap in quotes and escape internal quotes
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
};

/**
 * Convert user data to CSV row
 */
const userToCsvRow = (user: any): string => {
  return CSV_HEADERS.map(field => {
    let value: string | undefined | null;

    switch (field) {
      case 'dateOfBirth':
        value = formatDate(user[field]);
        break;
      case 'status':
        value = formatUserStatus(user[field]);
        break;
      default:
        value = user[field];
    }

    return escapeCsvField(value);
  }).join(',');
};

/**
 * Generate CSV content from users array
 */
const generateCsvContent = (users: any[]): string => {
  // Add BOM for proper Excel UTF-8 support
  const BOM = '\uFEFF';

  // Create header row
  const headerRow = CSV_HEADERS.join(',');

  // Create data rows
  const dataRows = users.map(userToCsvRow);

  // Combine all rows
  return BOM + [headerRow, ...dataRows].join('\n');
};

/**
 * Generate filename with timestamp
 */
const generateFilename = (): string => {
  const timestamp = new Date().toISOString().slice(0, 10); // YYYY-MM-DD format
  return `users_export_${timestamp}.csv`;
};

/**
 * Handle GET /api/users/export - Export users to CSV
 */
const handleExportUsers = async (
  req: NextApiRequest,
  res: NextApiResponse
): Promise<void> => {
  // Normalize query parameters (Next.js query can be string | string[])
  const normalizedQuery = Object.fromEntries(
    Object.entries(req.query).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value
    ])
  );

  // Validate query parameters
  const queryParams = validateQueryParams(exportQueryParamsSchema, normalizedQuery);

  // Build filter criteria
  const filters: any = {};
  if (queryParams.status) {
    filters.status = queryParams.status;
  }
  if (queryParams.search) {
    filters.search = queryParams.search;
  }

  // Get user repository
  const userRepository = getUserRepository();

  // Fetch all users (without pagination for export)
  const result = await userRepository.findMany({
    ...filters,
    page: 1,
    pageSize: 10000, // Large page size to get all users for export
    sortBy: 'createdAt',
    sortOrder: 'asc'
  });

  if (result.error) {
    const response = createErrorResponse(
      result.error.code,
      result.error.message,
      result.error.details,
      req.headers['x-request-id'] as string
    );
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }

  try {
    // Generate CSV content
    const csvContent = generateCsvContent(result.data.items);

    // Generate filename
    const filename = generateFilename();

    // Set response headers for CSV download
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    // Send CSV content
    res.status(HTTP_STATUS.OK).send(csvContent);
  } catch (error) {
    const response = createErrorResponse(
      ERROR_CODES.INTERNAL_SERVER_ERROR,
      'Failed to generate CSV export',
      { error: error instanceof Error ? error.message : 'Unknown error' },
      req.headers['x-request-id'] as string
    );
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
};

/**
 * Main API handler - only supports GET method
 */
const handler = async (
  req: NextApiRequest,
  res: NextApiResponse
): Promise<void> => {
  switch (req.method) {
    case 'GET':
      return handleExportUsers(req, res);
    default:
      const response = createErrorResponse(
        ERROR_CODES.METHOD_NOT_ALLOWED,
        `Method ${req.method} not allowed`,
        { allowedMethods: ['GET'] },
        req.headers['x-request-id'] as string
      );
      res.setHeader('Allow', ['GET']);
      res.status(HTTP_STATUS.BAD_REQUEST).json(response);
  }
};

export default withApiValidation(handler, {
  allowedMethods: ['GET'],
  requireContentType: false,
  operation: 'users-export-endpoint',
});
