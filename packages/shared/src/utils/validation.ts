/**
 * Validation helper utilities
 */

import { z } from 'zod';

/**
 * Check if email is valid format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Check if string is a valid UUID
 */
export const isValidUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

/**
 * Check if value is not null or undefined
 */
export const isNotNullOrUndefined = <T>(value: T | null | undefined): value is T => {
  return value !== null && value !== undefined;
};

/**
 * Check if string is not empty
 */
export const isNotEmptyString = (value: string | null | undefined): value is string => {
  return isNotNullOrUndefined(value) && value.trim().length > 0;
};

/**
 * Check if phone number is valid format
 */
export const isValidPhoneNumber = (phone: string): boolean => {
  // Basic phone validation - allows various international formats including Vietnamese numbers starting with 0
  const phoneRegex = /^[\+]?[0-9][\d]{0,15}$/;
  const cleanPhone = phone.replace(/[\s\-\(\)\.]/g, '');
  return phoneRegex.test(cleanPhone);
};

/**
 * Check if URL is valid format
 */
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Sanitize string input
 */
export const sanitizeString = (input: string): string => {
  return input.trim().replace(/[<>]/g, '');
};

/**
 * Check if date of birth is valid (not future, reasonable age)
 */
export const isValidDateOfBirth = (date: Date): boolean => {
  const now = new Date();
  const age = now.getFullYear() - date.getFullYear();
  
  // Must be in the past and reasonable age (0-150 years)
  return date < now && age >= 0 && age <= 150;
};

/**
 * Request validation schemas using Zod
 */
export const createUserValidationSchema = z.object({
  email: z.string().email('Invalid email format'),
  firstName: z.string().min(1, 'First name is required').max(100, 'First name too long'),
  lastName: z.string().min(1, 'Last name is required').max(100, 'Last name too long'),
  phone: z.string().optional().refine((val) => !val || isValidPhoneNumber(val), {
    message: 'Invalid phone number format',
  }),
  avatar: z.string().url('Invalid avatar URL').optional(),
  status: z.enum(['active', 'inactive', 'suspended']).default('active'),
  role: z.string().min(1, 'Role is required').max(50, 'Role too long'),
  department: z.string().max(100, 'Department name too long').optional(),
  jobTitle: z.string().max(100, 'Job title too long').optional(),
  dateOfBirth: z.string().optional().refine((val) => {
    if (!val) return true; // Optional field
    // Check if it's a valid date string (YYYY-MM-DD format)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(val)) return false;
    // Check if it's a valid date
    const date = new Date(val);
    return !isNaN(date.getTime()) && isValidDateOfBirth(date);
  }, { message: 'Invalid date format. Expected YYYY-MM-DD' }),
  address: z.string().max(255, 'Address too long').optional(),
  city: z.string().max(100, 'City name too long').optional(),
  country: z.string().max(100, 'Country name too long').optional(),
  notes: z.string().max(1000, 'Notes too long').optional(),
});

export const updateUserValidationSchema = createUserValidationSchema.partial().extend({
  id: z.string().uuid('Invalid user ID format'),
});

export const userQueryValidationSchema = z.object({
  page: z.coerce.number().int().min(1, 'Page must be at least 1').optional(),
  pageSize: z.coerce.number().int().min(1).max(100, 'Page size must be between 1 and 100').optional(),
  search: z.string().max(255, 'Search term too long').optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  sortBy: z.string().max(50, 'Sort field too long').optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

/**
 * Validation middleware for API requests
 */
export const validateRequestBody = <T>(schema: z.ZodSchema<T>, data: unknown): T => {
  return schema.parse(data);
};

/**
 * Validation middleware for query parameters
 */
export const validateQueryParams = <T>(schema: z.ZodSchema<T>, query: unknown): T => {
  return schema.parse(query);
};

/**
 * Safe validation that returns result or errors
 */
export const safeValidate = <T>(
  schema: z.ZodSchema<T>, 
  data: unknown
): { success: true; data: T } | { success: false; errors: z.ZodError } => {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, errors: result.error };
  }
};