// Database configuration exports
export {
  createSupabaseClient,
  getSupabaseClient,
  testDatabaseConnection,
  DatabaseUtils,
} from './database';

export type {
  Database,
  TypedSupabaseClient,
} from './database';

// Environment configuration exports
export {
  validateSupabaseEnv,
  getEnvVars,
  SupabaseEnvSchema,
} from './environment';

export type {
  SupabaseEnvConfig,
} from './environment';



