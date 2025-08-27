/**
 * User service for managing user data operations
 */

import { apiClient, ApiError } from './api-client';
import type { 
  UserListResponse, 
  User, 
  CreateUserRequest, 
  UpdateUserRequest,
  UserQueryParams,
  UserStatus,
  ApiResponse 
} from '@/shared';

/**
 * Parameters for fetching users (using shared types)
 */
export interface FetchUsersParams extends Partial<UserQueryParams> {}

/**
 * Result of fetching users with loading and error state
 */
export interface UsersResult {
  data: UserListResponse | null;
  loading: boolean;
  error: string | null;
}

/**
 * User service with API operations
 */
export const userService = {
  /**
   * Fetch users with pagination and filtering
   */
  fetchUsers: async (params: FetchUsersParams = {}): Promise<UserListResponse> => {
    try {
      const queryParams: Record<string, string | number> = {};

      if (params.page !== undefined) {
        queryParams.page = params.page;
      }
      if (params.pageSize !== undefined) {
        queryParams.pageSize = params.pageSize;
      }
      if (params.search) {
        queryParams.search = params.search;
      }
      if (params.status) {
        queryParams.status = params.status;
      }
      if (params.sortBy) {
        queryParams.sortBy = params.sortBy;
      }
      if (params.sortOrder) {
        queryParams.sortOrder = params.sortOrder;
      }

      const response = await apiClient.get<UserListResponse>('/users', queryParams);
      return response;
    } catch (error) {
      if (error instanceof ApiError) {
        // Re-throw with user-friendly message
        throw new Error(error.userMessage);
      }
      throw new Error('Failed to fetch users. Please try again.');
    }
  },

  /**
   * Get user by ID
   */
  getUserById: async (id: string): Promise<User> => {
    try {
      const response = await apiClient.get<User>(`/users/${id}`);
      return response;
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 404) {
          throw new Error('User not found.');
        }
        throw new Error(error.userMessage);
      }
      throw new Error('Failed to fetch user. Please try again.');
    }
  },

  /**
   * Create new user
   */
  createUser: async (userData: CreateUserRequest): Promise<User> => {
    try {
      const response = await apiClient.post<User>('/users', userData);
      return response;
    } catch (error) {
      if (error instanceof ApiError) {
        throw new Error(error.userMessage);
      }
      throw new Error('Failed to create user. Please try again.');
    }
  },

  /**
   * Update existing user
   */
  updateUser: async (id: string, userData: Partial<CreateUserRequest>): Promise<User> => {
    try {
      const response = await apiClient.put<User>(`/users/${id}`, userData);
      return response;
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 404) {
          throw new Error('User not found.');
        }
        throw new Error(error.userMessage);
      }
      throw new Error('Failed to update user. Please try again.');
    }
  },

  /**
   * Delete user
   */
  deleteUser: async (id: string): Promise<void> => {
    try {
      await apiClient.delete<void>(`/users/${id}`);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 404) {
          throw new Error('User not found.');
        }
        throw new Error(error.userMessage);
      }
      throw new Error('Failed to delete user. Please try again.');
    }
  },
};

/**
 * Format user's full name
 */
export const formatUserName = (user: User): string => {
  return `${user.firstName} ${user.lastName}`.trim();
};

/**
 * Format user status for display
 */
export const formatUserStatus = (status: UserStatus): string => {
  switch (status) {
    case 'active':
      return 'Active';
    case 'inactive':
      return 'Inactive';
    case 'suspended':
      return 'Suspended';
    default:
      return 'Unknown';
  }
};

/**
 * Get status badge color classes
 */
export const getStatusBadgeClasses = (status: UserStatus): string => {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'inactive':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    case 'suspended':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

/**
 * Format date for display
 */
export const formatDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) {
    return 'Invalid Date';
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dateObj);
};
