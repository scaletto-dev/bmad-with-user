/**
 * Base repository class with common database operations
 */

import { TypedSupabaseClient } from '../config/database';
import { RepositoryResponse, RepositoryResult, RepositoryError } from '../types/repository.types';

/**
 * Base repository class for common database operations
 */
export abstract class BaseRepository {
  protected client: TypedSupabaseClient;

  constructor(client: TypedSupabaseClient) {
    this.client = client;
  }

  /**
   * Create a successful repository result
   */
  protected success<T>(data: T): RepositoryResult<T> {
    return {
      data,
      error: null,
    };
  }

  /**
   * Create an error repository result
   */
  protected error(code: string, message: string, details?: Record<string, any>): RepositoryError {
    return {
      data: null,
      error: {
        code,
        message,
        details,
      },
    };
  }

  /**
   * Handle Supabase errors and convert to repository errors
   */
  protected handleSupabaseError(error: any, operation: string): RepositoryError {
    console.error(`Repository ${operation} error:`, error);

    // Map common Supabase error codes to application error codes
    if (error.code === 'PGRST116') {
      return this.error('NOT_FOUND', 'Resource not found');
    }
    
    if (error.code === '23505') {
      return this.error('DUPLICATE_ENTRY', 'Duplicate entry violation');
    }
    
    if (error.code === '23503') {
      return this.error('FOREIGN_KEY_VIOLATION', 'Foreign key constraint violation');
    }

    // Network or connection errors
    if (error.message?.includes('network') || error.message?.includes('connection')) {
      return this.error('CONNECTION_ERROR', 'Database connection failed');
    }

    // Generic database error
    return this.error(
      'DATABASE_ERROR',
      'Database operation failed',
      { originalError: error.message, code: error.code }
    );
  }
}
