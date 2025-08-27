/**
 * Supabase database client configuration
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { validateSupabaseEnv, getEnvVars } from './environment';
import type { User } from '../types/user.types';

/**
 * Database table definitions
 */
export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: Omit<User, 'id' | 'createdAt' | 'updatedAt'>;
        Update: Partial<Omit<User, 'id' | 'createdAt' | 'updatedAt'>>;
      };
    };
  };
}

/**
 * Typed Supabase client
 */
export type TypedSupabaseClient = SupabaseClient<Database>;

/**
 * Supabase client instance
 */
let supabaseClient: TypedSupabaseClient | null = null;

/**
 * Create and configure Supabase client
 */
export const createSupabaseClient = (): TypedSupabaseClient => {
  const envVars = getEnvVars();
  const config = validateSupabaseEnv(envVars);

  const client = createClient<Database>(
    config.SUPABASE_URL,
    config.SUPABASE_ANON_KEY,
    {
      auth: {
        persistSession: false, // No authentication for local deployment
      },
      db: {
        schema: 'public',
      },
      global: {
        headers: {
          'x-client-name': 'user-management-app',
        },
      },
    }
  );

  return client;
};

/**
 * Get or create Supabase client singleton
 */
export const getSupabaseClient = (): TypedSupabaseClient => {
  if (!supabaseClient) {
    supabaseClient = createSupabaseClient();
  }
  return supabaseClient;
};

/**
 * Test database connection
 */
export const testDatabaseConnection = async (): Promise<boolean> => {
  try {
    const client = getSupabaseClient();
    const { error } = await client.from('users').select('count', { count: 'exact', head: true });
    
    if (error) {
      console.error('Database connection test failed:', error.message);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Database connection test error:', error);
    return false;
  }
};

/**
 * Database connection utility functions
 */
export const DatabaseUtils = {
  /**
   * Check if database is accessible
   */
  isConnected: testDatabaseConnection,
  
  /**
   * Get database client
   */
  getClient: getSupabaseClient,
  
  /**
   * Create new client instance
   */
  createClient: createSupabaseClient,
  
  /**
   * Reset client instance (useful for testing)
   */
  resetClient: () => {
    supabaseClient = null;
  },
} as const;
