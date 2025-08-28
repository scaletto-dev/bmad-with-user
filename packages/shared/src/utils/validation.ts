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
// Note: request schemas live in packages/shared/src/schemas to avoid cycles

// Note: update schema re-export removed to avoid circular imports

// Note: query params schema lives in schemas; not re-exported here to avoid cycles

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