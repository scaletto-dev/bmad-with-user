import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { validateSupabaseEnv, getEnvVars, SupabaseEnvSchema } from './environment';

describe('Environment Configuration', () => {
  const validEnv = {
    SUPABASE_URL: 'https://test-project.supabase.co',
    SUPABASE_ANON_KEY: 'test-anon-key',
    SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-key',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    // Clean up environment
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  });

  describe('SupabaseEnvSchema', () => {
    it('should validate correct environment variables', () => {
      const result = SupabaseEnvSchema.parse(validEnv);
      expect(result).toEqual(validEnv);
    });

    it('should require SUPABASE_URL', () => {
      const invalidEnv = { ...validEnv };
      delete invalidEnv.SUPABASE_URL;
      
      expect(() => SupabaseEnvSchema.parse(invalidEnv)).toThrow();
    });

    it('should validate SUPABASE_URL format', () => {
      const invalidEnv = { ...validEnv, SUPABASE_URL: 'not-a-url' };
      
      expect(() => SupabaseEnvSchema.parse(invalidEnv)).toThrow('Invalid Supabase URL format');
    });

    it('should require SUPABASE_ANON_KEY', () => {
      const invalidEnv = { ...validEnv };
      delete invalidEnv.SUPABASE_ANON_KEY;
      
      expect(() => SupabaseEnvSchema.parse(invalidEnv)).toThrow();
    });

    it('should make SUPABASE_SERVICE_ROLE_KEY optional', () => {
      const envWithoutServiceKey = { ...validEnv };
      delete envWithoutServiceKey.SUPABASE_SERVICE_ROLE_KEY;
      
      const result = SupabaseEnvSchema.parse(envWithoutServiceKey);
      expect(result.SUPABASE_SERVICE_ROLE_KEY).toBeUndefined();
    });

    it('should reject empty strings', () => {
      const invalidEnv = { ...validEnv, SUPABASE_ANON_KEY: '' };
      
      expect(() => SupabaseEnvSchema.parse(invalidEnv)).toThrow('Supabase anonymous key is required');
    });
  });

  describe('validateSupabaseEnv', () => {
    it('should return validated config for valid environment', () => {
      const result = validateSupabaseEnv(validEnv);
      expect(result).toEqual(validEnv);
    });

    it('should throw descriptive error for invalid environment', () => {
      const invalidEnv = { SUPABASE_URL: 'invalid' };
      
      expect(() => validateSupabaseEnv(invalidEnv)).toThrow('Missing or invalid environment variables');
      
      try {
        validateSupabaseEnv(invalidEnv);
      } catch (error) {
        const errorMessage = (error as Error).message;
        expect(errorMessage).toContain('Invalid Supabase URL format');
        expect(errorMessage).toContain('SUPABASE_ANON_KEY');
        expect(errorMessage).toContain('Required');
      }
    });

    it('should provide helpful error messages', () => {
      try {
        validateSupabaseEnv({});
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        const errorMessage = (error as Error).message;
        expect(errorMessage).toContain('Please ensure the following environment variables are set');
        expect(errorMessage).toContain('SUPABASE_URL: Your Supabase project URL');
        expect(errorMessage).toContain('SUPABASE_ANON_KEY: Your Supabase anonymous key');
      }
    });

    it('should handle non-Zod errors', () => {
      // Mock a non-Zod error
      const originalParse = SupabaseEnvSchema.parse;
      SupabaseEnvSchema.parse = vi.fn(() => {
        throw new Error('Some other error');
      });

      expect(() => validateSupabaseEnv(validEnv)).toThrow('Some other error');

      // Restore
      SupabaseEnvSchema.parse = originalParse;
    });
  });

  describe('getEnvVars', () => {
    it('should return browser environment variables when window exists', () => {
      // Mock browser environment
      const originalWindow = global.window;
      global.window = {} as any;
      
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://browser.supabase.co';
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'browser-anon-key';
      
      const result = getEnvVars();
      
      expect(result).toEqual({
        SUPABASE_URL: 'https://browser.supabase.co',
        SUPABASE_ANON_KEY: 'browser-anon-key',
      });
      
      // Restore
      global.window = originalWindow;
    });

    it('should return Node.js environment variables when window does not exist', () => {
      // Ensure we're in Node.js environment
      const originalWindow = global.window;
      global.window = undefined as any;
      
      process.env.SUPABASE_URL = 'https://nodejs.supabase.co';
      process.env.SUPABASE_ANON_KEY = 'nodejs-anon-key';
      process.env.SUPABASE_SERVICE_ROLE_KEY = 'nodejs-service-key';
      
      const result = getEnvVars();
      
      expect(result).toEqual({
        SUPABASE_URL: 'https://nodejs.supabase.co',
        SUPABASE_ANON_KEY: 'nodejs-anon-key',
        SUPABASE_SERVICE_ROLE_KEY: 'nodejs-service-key',
      });
      
      // Restore
      global.window = originalWindow;
    });

    it('should handle undefined environment variables', () => {
      const originalWindow = global.window;
      global.window = undefined as any;
      
      // Don't set any environment variables
      const result = getEnvVars();
      
      expect(result).toEqual({
        SUPABASE_URL: undefined,
        SUPABASE_ANON_KEY: undefined,
        SUPABASE_SERVICE_ROLE_KEY: undefined,
      });
      
      global.window = originalWindow;
    });
  });

  describe('Integration Tests', () => {
    it('should work end-to-end with valid environment', () => {
      process.env.SUPABASE_URL = validEnv.SUPABASE_URL;
      process.env.SUPABASE_ANON_KEY = validEnv.SUPABASE_ANON_KEY;
      process.env.SUPABASE_SERVICE_ROLE_KEY = validEnv.SUPABASE_SERVICE_ROLE_KEY;
      
      const envVars = getEnvVars();
      const config = validateSupabaseEnv(envVars);
      
      expect(config).toEqual(validEnv);
    });

    it('should work with minimal required environment', () => {
      process.env.SUPABASE_URL = validEnv.SUPABASE_URL;
      process.env.SUPABASE_ANON_KEY = validEnv.SUPABASE_ANON_KEY;
      
      const envVars = getEnvVars();
      const config = validateSupabaseEnv(envVars);
      
      expect(config.SUPABASE_URL).toBe(validEnv.SUPABASE_URL);
      expect(config.SUPABASE_ANON_KEY).toBe(validEnv.SUPABASE_ANON_KEY);
      expect(config.SUPABASE_SERVICE_ROLE_KEY).toBeUndefined();
    });
  });
});
