/**
 * UserRepository - Data access layer for user operations
 */

import { User, CreateUserRequest, UpdateUserRequest } from '../types/user.types';
import { UserQueryOptions, RepositoryResponse, PaginatedResult } from '../types/repository.types';
import { BaseRepository } from './base-repository';
import { TypedSupabaseClient, getSupabaseClient } from '../config/database';

/**
 * User repository for database operations
 */
export class UserRepository extends BaseRepository {
  constructor(client?: TypedSupabaseClient) {
    super(client || getSupabaseClient());
  }

  /**
   * Find many users with pagination, filtering, and sorting
   */
  async findMany(options: UserQueryOptions = {}): Promise<RepositoryResponse<PaginatedResult<User>>> {
    try {
      const {
        page = 1,
        pageSize = 25,
        search,
        status,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = options;

      // Build base query
      let query = this.client
        .from('users')
        .select('*', { count: 'exact' });

      // Apply filters
      if (search) {
        // Search in firstName, lastName, and email
        query = query.or(`firstName.ilike.%${search}%,lastName.ilike.%${search}%,email.ilike.%${search}%`);
      }

      if (status) {
        query = query.eq('status', status);
      }

      // Apply sorting
      const ascending = sortOrder === 'asc';
      query = query.order(sortBy, { ascending });

      // Apply pagination
      const startIndex = (page - 1) * pageSize;
      query = query.range(startIndex, startIndex + pageSize - 1);

      const { data, error, count } = await query;

      if (error) {
        return this.handleSupabaseError(error, 'findMany');
      }

      const result: PaginatedResult<User> = {
        items: data || [],
        total: count || 0,
        page,
        pageSize,
      };

      return this.success(result);
    } catch (error) {
      return this.handleSupabaseError(error, 'findMany');
    }
  }

  /**
   * Find user by ID
   */
  async findById(id: string): Promise<RepositoryResponse<User | null>> {
    try {
      const { data, error } = await this.client
        .from('users')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return this.success(null);
        }
        return this.handleSupabaseError(error, 'findById');
      }

      return this.success(data);
    } catch (error) {
      return this.handleSupabaseError(error, 'findById');
    }
  }

  /**
   * Create a new user
   */
  async create(userData: CreateUserRequest): Promise<RepositoryResponse<User>> {
    try {
      const { data, error } = await this.client
        .from('users')
        .insert(userData as any)
        .select()
        .single();

      if (error) {
        return this.handleSupabaseError(error, 'create');
      }

      return this.success(data);
    } catch (error) {
      return this.handleSupabaseError(error, 'create');
    }
  }

  /**
   * Update an existing user
   */
  async update(id: string, userData: Partial<CreateUserRequest>): Promise<RepositoryResponse<User>> {
    try {
      // Remove audit fields that should not be manually updated
      const { createdAt, updatedAt, ...updateData } = userData as any;
      
      const { data, error } = await this.client
        .from('users')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return this.handleSupabaseError(error, 'update');
      }

      return this.success(data);
    } catch (error) {
      return this.handleSupabaseError(error, 'update');
    }
  }

  /**
   * Delete a user by ID
   */
  async delete(id: string): Promise<RepositoryResponse<boolean>> {
    try {
      const { error } = await this.client
        .from('users')
        .delete()
        .eq('id', id);

      if (error) {
        return this.handleSupabaseError(error, 'delete');
      }

      return this.success(true);
    } catch (error) {
      return this.handleSupabaseError(error, 'delete');
    }
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<RepositoryResponse<User | null>> {
    try {
      const { data, error } = await this.client
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return this.success(null);
        }
        return this.handleSupabaseError(error, 'findByEmail');
      }

      return this.success(data);
    } catch (error) {
      return this.handleSupabaseError(error, 'findByEmail');
    }
  }

  /**
   * Check if user exists by email
   */
  async existsByEmail(email: string): Promise<RepositoryResponse<boolean>> {
    try {
      const { data, error } = await this.client
        .from('users')
        .select('id')
        .eq('email', email)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return this.success(false);
        }
        return this.handleSupabaseError(error, 'existsByEmail');
      }

      return this.success(!!data);
    } catch (error) {
      return this.handleSupabaseError(error, 'existsByEmail');
    }
  }

  /**
   * Get total user count
   */
  async count(): Promise<RepositoryResponse<number>> {
    try {
      const { count, error } = await this.client
        .from('users')
        .select('*', { count: 'exact', head: true });

      if (error) {
        return this.handleSupabaseError(error, 'count');
      }

      return this.success(count || 0);
    } catch (error) {
      return this.handleSupabaseError(error, 'count');
    }
  }
}

/**
 * Singleton instance of UserRepository
 */
let userRepositoryInstance: UserRepository | null = null;

/**
 * Get or create UserRepository singleton instance
 */
export const getUserRepository = (): UserRepository => {
  if (!userRepositoryInstance) {
    userRepositoryInstance = new UserRepository();
  }
  return userRepositoryInstance;
};

/**
 * Reset UserRepository instance (useful for testing)
 */
export const resetUserRepository = (): void => {
  userRepositoryInstance = null;
};
