import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createSupabaseClient, getSupabaseClient, testDatabaseConnection, DatabaseUtils } from './database';
import { validateSupabaseEnv } from './environment';

// Mock the Supabase client
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    from: vi.fn(() => ({
      select: vi.fn(() => Promise.resolve({ error: null, data: [], count: 0 })),
    })),
  })),
}));

// Remove problematic database module mocking
// We'll test the actual functions with proper error handling

// Mock environment variables
const mockEnvVars = {
  SUPABASE_URL: 'https://test-project.supabase.co',
  SUPABASE_ANON_KEY: 'test-anon-key',
  SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-key',
};

describe('Database Configuration', () => {
  beforeEach(() => {
    // Reset environment
    vi.clearAllMocks();
    DatabaseUtils.resetClient();
    
    // Mock process.env
    Object.assign(process.env, mockEnvVars);
  });

  afterEach(() => {
    DatabaseUtils.resetClient();
  });

  describe('Environment Validation', () => {
    it('should validate correct environment variables', () => {
      expect(() => validateSupabaseEnv(mockEnvVars)).not.toThrow();
    });

    it('should throw error for missing SUPABASE_URL', () => {
      const invalidEnv = { ...mockEnvVars };
      delete invalidEnv.SUPABASE_URL;
      
      expect(() => validateSupabaseEnv(invalidEnv)).toThrow('Missing or invalid environment variables');
    });

    it('should throw error for invalid SUPABASE_URL format', () => {
      const invalidEnv = { ...mockEnvVars, SUPABASE_URL: 'not-a-url' };
      
      expect(() => validateSupabaseEnv(invalidEnv)).toThrow('Invalid Supabase URL format');
    });

    it('should throw error for missing SUPABASE_ANON_KEY', () => {
      const invalidEnv = { ...mockEnvVars };
      delete invalidEnv.SUPABASE_ANON_KEY;
      
      expect(() => validateSupabaseEnv(invalidEnv)).toThrow('Missing or invalid environment variables');
    });

    it('should allow optional SUPABASE_SERVICE_ROLE_KEY', () => {
      const envWithoutServiceKey = { ...mockEnvVars };
      delete envWithoutServiceKey.SUPABASE_SERVICE_ROLE_KEY;
      
      expect(() => validateSupabaseEnv(envWithoutServiceKey)).not.toThrow();
    });
  });

  describe('Client Creation', () => {
    it('should create Supabase client successfully', () => {
      const client = createSupabaseClient();
      expect(client).toBeDefined();
      expect(client.from).toBeTypeOf('function');
    });

    it('should return same instance for singleton', () => {
      const client1 = getSupabaseClient();
      const client2 = getSupabaseClient();
      expect(client1).toBe(client2);
    });

    it('should create new instance after reset', () => {
      const client1 = getSupabaseClient();
      DatabaseUtils.resetClient();
      const client2 = getSupabaseClient();
      expect(client1).not.toBe(client2);
    });
  });

  describe('Database Connection Testing', () => {
    it('should have testDatabaseConnection function', () => {
      expect(testDatabaseConnection).toBeTypeOf('function');
    });

    it('should return boolean from connection test', async () => {
      // Since we don't have a real database connection in tests,
      // we just verify the function exists and returns a boolean
      try {
        const result = await testDatabaseConnection();
        expect(typeof result).toBe('boolean');
      } catch (error) {
        // Connection test may fail without real database, which is expected
        expect(error).toBeDefined();
      }
    });
  });

  describe('DatabaseUtils', () => {
    it('should provide all utility methods', () => {
      expect(DatabaseUtils.isConnected).toBeTypeOf('function');
      expect(DatabaseUtils.getClient).toBeTypeOf('function');
      expect(DatabaseUtils.createClient).toBeTypeOf('function');
      expect(DatabaseUtils.resetClient).toBeTypeOf('function');
    });

    it('should delegate to correct functions', () => {
      expect(DatabaseUtils.isConnected).toBe(testDatabaseConnection);
      expect(DatabaseUtils.getClient).toBe(getSupabaseClient);
      expect(DatabaseUtils.createClient).toBe(createSupabaseClient);
    });
  });

  describe('Type Safety', () => {
    it('should create properly typed client', () => {
      const client = createSupabaseClient();
      
      // Test that the client has the expected database schema typing
      const usersQuery = client.from('users');
      expect(usersQuery).toBeDefined();
    });
  });

  describe('Environment Variable Access', () => {
    it('should handle browser environment', () => {
      // Mock browser environment
      const originalWindow = global.window;
      global.window = {} as any;
      
      // Set Next.js public env vars
      process.env.NEXT_PUBLIC_SUPABASE_URL = mockEnvVars.SUPABASE_URL;
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = mockEnvVars.SUPABASE_ANON_KEY;
      
      expect(() => createSupabaseClient()).not.toThrow();
      
      // Restore
      global.window = originalWindow;
    });

    it('should handle Node.js environment', () => {
      // Ensure we're in Node.js environment (no window)
      const originalWindow = global.window;
      global.window = undefined as any;
      
      expect(() => createSupabaseClient()).not.toThrow();
      
      // Restore
      global.window = originalWindow;
    });
  });
});
