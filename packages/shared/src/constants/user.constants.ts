/**
 * User-related constants
 */

/**
 * Default pagination settings
 */
export const USER_PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 25,
  MAX_PAGE_SIZE: 100,
  PAGE_SIZE_OPTIONS: [10, 25, 50] as const,
} as const;

/**
 * User status options
 */
export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
} as const;

/**
 * Default user role
 */
export const DEFAULT_USER_ROLE = 'user';

/**
 * User table field names for CSV export/import
 */
export const USER_FIELDS = {
  ID: 'id',
  EMAIL: 'email',
  FIRST_NAME: 'firstName',
  LAST_NAME: 'lastName',
  PHONE: 'phone',
  AVATAR: 'avatar',
  STATUS: 'status',
  ROLE: 'role',
  DEPARTMENT: 'department',
  JOB_TITLE: 'jobTitle',
  DATE_OF_BIRTH: 'dateOfBirth',
  ADDRESS: 'address',
  CITY: 'city',
  COUNTRY: 'country',
  NOTES: 'notes',
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
} as const;

/**
 * Validation constraints
 */
export const USER_VALIDATION = {
  MIN_NAME_LENGTH: 1,
  MAX_NAME_LENGTH: 100,
  MAX_EMAIL_LENGTH: 255,
  MAX_PHONE_LENGTH: 20,
  MAX_NOTES_LENGTH: 1000,
  MAX_ADDRESS_LENGTH: 255,
} as const;



