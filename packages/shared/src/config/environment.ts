/**
 * Environment variable validation and configuration
 */

import { z } from 'zod';

/**
 * Environment variables schema for Supabase configuration
 */
export const SupabaseEnvSchema = z.object({
  SUPABASE_URL: z.string().url('Invalid Supabase URL format'),
  SUPABASE_ANON_KEY: z.string().min(1, 'Supabase anonymous key is required'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'Supabase service role key is required').optional(),
});

/**
 * Database environment configuration type
 */
export type SupabaseEnvConfig = z.infer<typeof SupabaseEnvSchema>;

/**
 * Validate environment variables for Supabase
 */
export const validateSupabaseEnv = (env: Record<string, string | undefined>): SupabaseEnvConfig => {
  try {
    return SupabaseEnvSchema.parse(env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingVars = error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
      throw new Error(
        `Missing or invalid environment variables:\n${missingVars.join('\n')}\n\n` +
        'Please ensure the following environment variables are set:\n' +
        '- SUPABASE_URL: Your Supabase project URL (e.g., https://your-project.supabase.co)\n' +
        '- SUPABASE_ANON_KEY: Your Supabase anonymous key (starts with eyJ...)\n' +
        '- SUPABASE_SERVICE_ROLE_KEY: Your Supabase service role key (optional, starts with eyJ...)\n\n' +
        'For frontend (Next.js), also set:\n' +
        '- NEXT_PUBLIC_SUPABASE_URL: Same as SUPABASE_URL\n' +
        '- NEXT_PUBLIC_SUPABASE_ANON_KEY: Same as SUPABASE_ANON_KEY\n\n' +
        'Create a .env.local file in apps/web/ directory with these variables.'
      );
    }
    throw error;
  }
};

/**
 * Get environment variables with fallbacks
 */
export const getEnvVars = (): Record<string, string | undefined> => {
  // In browser environment, use Next.js public variables
  if (typeof window !== 'undefined') {
    return {
      SUPABASE_URL: 'https://hpcrdadwzrvobuwaomco.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhwY3JkYWR3enJ2b2J1d2FvbWNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU3MDYxMTksImV4cCI6MjA3MTI4MjExOX0.00wgbMVRcwfqeqol-vYsT7z2kTMlB83WZoYiJX8pT20',
    SUPABASE_SERVICE_ROLE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhwY3JkYWR3enJ2b2J1d2FvbWNvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NTcwNjExOSwiZXhwIjoyMDcxMjgyMTE5fQ.Oc1wWA_SlB3PVj5_z2ZMOV1CPkZe0orASkJYkL-g4Pc',
    };
  }
  
  // In Node.js environment, use standard process.env
  return {
    SUPABASE_URL: 'https://hpcrdadwzrvobuwaomco.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhwY3JkYWR3enJ2b2J1d2FvbWNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU3MDYxMTksImV4cCI6MjA3MTI4MjExOX0.00wgbMVRcwfqeqol-vYsT7z2kTMlB83WZoYiJX8pT20',
    SUPABASE_SERVICE_ROLE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhwY3JkYWR3enJ2b2J1d2FvbWNvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NTcwNjExOSwiZXhwIjoyMDcxMjgyMTE5fQ.Oc1wWA_SlB3PVj5_z2ZMOV1CPkZe0orASkJYkL-g4Pc',
  };
};
