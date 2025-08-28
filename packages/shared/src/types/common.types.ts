/**
 * Common utility types used across the application
 */

/**
 * Make specified properties required
 */
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

/**
 * Make specified properties optional
 */
export type OptionalFields<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/**
 * Extract keys of type T that have values assignable to type U
 */
export type KeysOfType<T, U> = {
  [K in keyof T]: T[K] extends U ? K : never;
}[keyof T];

/**
 * Environment variables type
 */
export interface EnvironmentConfig {
  NODE_ENV: 'development' | 'production' | 'test';
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  DATABASE_URL?: string;
}

/**
 * Sort order enumeration
 */
export type SortOrder = 'asc' | 'desc';

/**
 * Generic ID type
 */
export type ID = string;

/**
 * Timestamp type
 */
export type Timestamp = Date | string;



