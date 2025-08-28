import type { NextApiRequest, NextApiResponse } from 'next';
import { parse } from 'papaparse';
import {    
  getUserRepository,
  createErrorResponse,
  createSuccessResponse,
  ERROR_CODES,
  HTTP_STATUS,
  validateRequestBody,
  createUserRequestSchema,
} from '@/shared';

/**
 * Import result interface
 */
interface ImportResult {
  imported: number;
  errors: Array<{
    row: number;
    error: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data?: Record<string, any>;
  }>;
  failedRowsCsv?: string;
}

/**
 * CSV header mapping configuration
 */
const EXPECTED_HEADERS = [
  'email', 'firstName', 'lastName', 'phone', 'avatar',
  'status', 'role', 'department', 'jobTitle', 'dateOfBirth',
  'address', 'city', 'country', 'notes'
];

/**
 * CSV field mapping schema
 */
/**
 * Map CSV headers to expected field names
 */
const mapHeaders = (headers: string[]): Record<string, string> => {
  const mapping: Record<string, string> = {};

  headers.forEach(header => {
    const normalizedHeader = header.toLowerCase().trim();

    // Exact matches
    if (EXPECTED_HEADERS.includes(normalizedHeader)) {
      mapping[header] = normalizedHeader;
      return;
    }

    // Fuzzy matches
    if (normalizedHeader.includes('email')) mapping[header] = 'email';
    else if (normalizedHeader.includes('first') && normalizedHeader.includes('name')) mapping[header] = 'firstName';
    else if (normalizedHeader.includes('last') && normalizedHeader.includes('name')) mapping[header] = 'lastName';
    else if (normalizedHeader.includes('phone')) mapping[header] = 'phone';
    else if (normalizedHeader.includes('avatar')) mapping[header] = 'avatar';
    else if (normalizedHeader.includes('status')) mapping[header] = 'status';
    else if (normalizedHeader.includes('role')) mapping[header] = 'role';
    else if (normalizedHeader.includes('department')) mapping[header] = 'department';
    else if (normalizedHeader.includes('job') && normalizedHeader.includes('title')) mapping[header] = 'jobTitle';
    else if (normalizedHeader.includes('birth') || normalizedHeader.includes('dob')) mapping[header] = 'dateOfBirth';
    else if (normalizedHeader.includes('address')) mapping[header] = 'address';
    else if (normalizedHeader.includes('city')) mapping[header] = 'city';
    else if (normalizedHeader.includes('country')) mapping[header] = 'country';
    else if (normalizedHeader.includes('notes') || normalizedHeader.includes('comment')) mapping[header] = 'notes';
  });

  return mapping;
};

/**
 * Parse and validate CSV data
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const parseCsvData = (csvContent: string): Promise<Array<Record<string, any>>> => {
  return new Promise((resolve, reject) => {
    parse(csvContent, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header: string) => header.trim(),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      complete: (results: any) => {
        if (results.errors && results.errors.length > 0) {
          reject(new Error(`CSV parsing errors: ${results.errors.map(e => e.message).join(', ')}`));
          return;
        }
        resolve(results.data);
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      error: (error: any) => {
        reject(new Error(`CSV parsing failed: ${error.message}`));
      }
    });
  });
};

/**
 * Validate and transform row data
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const validateRowData = (row: Record<string, any>, headerMapping: Record<string, string>, rowNumber: number): any => {
  const mappedData: Record<string, any> = {};

  // Map CSV columns to expected fields
  Object.entries(headerMapping).forEach(([csvHeader, expectedField]) => {
    if (row[csvHeader] !== undefined && row[csvHeader] !== '') {
      mappedData[expectedField] = row[csvHeader];
    }
  });

  // Validate using the create user schema
  const validatedData = validateRequestBody(createUserRequestSchema, mappedData);

  return validatedData;
};

/**
 * Generate CSV content for failed rows
 */
const generateFailedRowsCsv = (failedRows: Array<{ row: number; data: Record<string, any>; error: string }>): string => {
  if (failedRows.length === 0) return '';

  const BOM = '\uFEFF';
  const headers = ['Row Number', 'Error', ...EXPECTED_HEADERS];

  const csvRows = failedRows.map(failedRow => [
    failedRow.row.toString(),
    `"${failedRow.error.replace(/"/g, '""')}"`,
    ...EXPECTED_HEADERS.map(field => {
      const value = failedRow.data[field] || '';
      return value.toString().includes(',') ? `"${value.toString().replace(/"/g, '""')}"` : value.toString();
    })
  ]);

  const csvContent = [headers, ...csvRows].map(row => row.join(',')).join('\n');
  return BOM + csvContent;
};

/**
 * Handle POST /api/users/import - Import users from CSV
 */
const handleImportUsers = async (
  req: NextApiRequest,
  res: NextApiResponse
): Promise<void> => {
  try {
    // Parse multipart form data
    const formidable = (await import('formidable')).default;
    const form = formidable({
      maxFileSize: 10 * 1024 * 1024, // 10MB limit
      allowEmptyFiles: false,
      filter: (part) => {
        return part.mimetype === 'text/csv' || part.originalFilename?.endsWith('.csv') || false;
      }
    });

    const [fields, files] = await form.parse(req);

    // Check if file was uploaded
    const file = files.file?.[0];
    if (!file) {
      const response = createErrorResponse(
        ERROR_CODES.VALIDATION_ERROR,
        'No CSV file uploaded',
        { field: 'file' },
        req.headers['x-request-id'] as string
      );
      return res.status(HTTP_STATUS.BAD_REQUEST).json(response);
    }

    // Validate file type
    if (!file.mimetype?.includes('csv') && !file.originalFilename?.endsWith('.csv')) {
      const response = createErrorResponse(
        ERROR_CODES.UNSUPPORTED_MEDIA_TYPE,
        'Only CSV files are supported',
        { field: 'file', receivedType: file.mimetype },
        req.headers['x-request-id'] as string
      );
      return res.status(HTTP_STATUS.BAD_REQUEST).json(response);
    }

    // Read file content
    const fs = await import('fs');
    const csvContent = fs.readFileSync(file.filepath, 'utf-8');

    // Parse CSV data
    const csvData = await parseCsvData(csvContent);

    if (csvData.length === 0) {
      const response = createErrorResponse(
        ERROR_CODES.VALIDATION_ERROR,
        'CSV file is empty or contains no valid data rows',
        { field: 'file' },
        req.headers['x-request-id'] as string
      );
      return res.status(HTTP_STATUS.BAD_REQUEST).json(response);
    }

    // Map headers
    const firstRow = csvData[0];
    const headerMapping = mapHeaders(Object.keys(firstRow));

    // Validate header mapping
    const requiredFields = ['email', 'firstName', 'lastName'];
    const missingFields = requiredFields.filter(field => !Object.values(headerMapping).includes(field));

    if (missingFields.length > 0) {
      const response = createErrorResponse(
        ERROR_CODES.VALIDATION_ERROR,
        `CSV file is missing required columns: ${missingFields.join(', ')}`,
        { missingFields, availableHeaders: Object.keys(firstRow) },
        req.headers['x-request-id'] as string
      );
      return res.status(HTTP_STATUS.BAD_REQUEST).json(response);
    }

    // Process each row
    const userRepository = getUserRepository();
    const results: ImportResult = {
      imported: 0,
      errors: []
    };

    const failedRows: Array<{ row: number; data: Record<string, any>; error: string }> = [];

    for (let i = 0; i < csvData.length; i++) {
      const rowNumber = i + 2; // +2 because of 0-index and header row
      const row = csvData[i];

      try {
        const userData = validateRowData(row, headerMapping, rowNumber);
        const existingUserResponse = await userRepository.findByEmail(userData.email);
        if (existingUserResponse.error) {
          results.errors.push({
            row: rowNumber,
            error: `Database error while checking user existence: ${existingUserResponse.error.message}`,
            data: row
          });
          failedRows.push({ row: rowNumber, data: row, error: `Database error while checking user existence: ${existingUserResponse.error.message}` });
          continue;
        }
        if (existingUserResponse.data) {
          results.errors.push({
            row: rowNumber,
            error: `User with email ${userData.email} already exists`,
            data: row
          });
          failedRows.push({ row: rowNumber, data: row, error: `User with email ${userData.email} already exists` });
          continue;
        }

        // Create user
        const createResult = await userRepository.create({
          ...userData,
          createdAt: new Date(),
          updatedAt: new Date()
        });

        if (createResult.error) {
          results.errors.push({
            row: rowNumber,
            error: createResult.error.message,
            data: row
          });
          failedRows.push({ row: rowNumber, data: row, error: createResult.error.message });
          continue;
        }

        results.imported++;

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown validation error';
        results.errors.push({
          row: rowNumber,
          error: errorMessage,
          data: row
        });
        failedRows.push({ row: rowNumber, data: row, error: errorMessage });
      }
    }

    // Generate failed rows CSV if there are failures
    if (failedRows.length > 0) {
      results.failedRowsCsv = generateFailedRowsCsv(failedRows);
    }

    // Clean up uploaded file
    fs.unlinkSync(file.filepath);

    const response = createSuccessResponse(results);
    res.status(HTTP_STATUS.OK).json(response);

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Import processing failed';

    const response = createErrorResponse(
      ERROR_CODES.INTERNAL_SERVER_ERROR,
      errorMessage,
      { error: error instanceof Error ? error.message : 'Unknown error' },
      req.headers['x-request-id'] as string
    );
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
};

/**
 * Main API handler - only supports POST method
 */
const handler = async (
  req: NextApiRequest,
  res: NextApiResponse
): Promise<void> => {
  switch (req.method) {
    case 'POST':
      return handleImportUsers(req, res);
    default:
      const response = createErrorResponse(
        ERROR_CODES.METHOD_NOT_ALLOWED,
        `Method ${req.method} not allowed`,
        { allowedMethods: ['POST'] },
        req.headers['x-request-id'] as string
      );
      res.setHeader('Allow', ['POST']);
      res.status(HTTP_STATUS.BAD_REQUEST).json(response);
  }
};

export default handler;

export const config = {
  api: {
    bodyParser: false, // Disable Next.js body parser for multipart form data
  },
};
