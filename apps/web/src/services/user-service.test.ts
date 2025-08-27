import { describe, it, expect, vi, beforeEach } from 'vitest';
import { userService, formatUserName, formatUserStatus, getStatusBadgeClasses, formatDate } from './user-service';
import { apiClient } from './api-client';
import type { User, UserListResponse } from '@/shared';

// Mock the API client
vi.mock('./api-client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockUser: User = {
  id: '123e4567-e89b-12d3-a456-426614174000',
  email: 'john.doe@example.com',
  firstName: 'John',
  lastName: 'Doe',
  phone: '+1-555-0123',
  avatar: 'https://example.com/avatar.jpg',
  status: 'active',
  role: 'admin',
  department: 'Engineering',
  jobTitle: 'Software Engineer',
  dateOfBirth: new Date('1985-01-15'),
  address: '123 Main St',
  city: 'San Francisco',
  country: 'USA',
  notes: 'Test user',
  createdAt: new Date('2024-01-01T00:00:00Z'),
  updatedAt: new Date('2024-01-01T00:00:00Z'),
};

const mockUserListResponse: UserListResponse = {
  users: [mockUser],
  total: 1,
  page: 1,
  pageSize: 25,
};

describe('userService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('fetchUsers', () => {
    it('should fetch users successfully', async () => {
      vi.mocked(apiClient.get).mockResolvedValue(mockUserListResponse);

      const result = await userService.fetchUsers();

      expect(apiClient.get).toHaveBeenCalledWith('/users', {});
      expect(result).toEqual(mockUserListResponse);
    });

    it('should fetch users with parameters', async () => {
      vi.mocked(apiClient.get).mockResolvedValue(mockUserListResponse);

      const params = {
        page: 2,
        pageSize: 10,
        search: 'john',
        status: 'active' as const,
        sortBy: 'email',
        sortOrder: 'asc' as const,
      };

      await userService.fetchUsers(params);

      expect(apiClient.get).toHaveBeenCalledWith('/users', params);
    });

    it('should handle API errors', async () => {
      const apiError = new Error('API Error');
      vi.mocked(apiClient.get).mockRejectedValue(apiError);

      await expect(userService.fetchUsers()).rejects.toThrow('Failed to fetch users. Please try again.');
    });
  });

  describe('getUserById', () => {
    it('should get user by ID successfully', async () => {
      vi.mocked(apiClient.get).mockResolvedValue(mockUser);

      const result = await userService.getUserById('123');

      expect(apiClient.get).toHaveBeenCalledWith('/users/123');
      expect(result).toEqual(mockUser);
    });
  });

  describe('createUser', () => {
    it('should create user successfully', async () => {
      const { id, createdAt, updatedAt, ...userData } = mockUser;

      vi.mocked(apiClient.post).mockResolvedValue(mockUser);

      const result = await userService.createUser(userData);

      expect(apiClient.post).toHaveBeenCalledWith('/users', userData);
      expect(result).toEqual(mockUser);
    });
  });

  describe('updateUser', () => {
    it('should update user successfully', async () => {
      const updateData = { firstName: 'Jane' };
      vi.mocked(apiClient.put).mockResolvedValue({ ...mockUser, ...updateData });

      const result = await userService.updateUser('123', updateData);

      expect(apiClient.put).toHaveBeenCalledWith('/users/123', updateData);
      expect(result.firstName).toBe('Jane');
    });
  });

  describe('deleteUser', () => {
    it('should delete user successfully', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue(undefined);

      await userService.deleteUser('123');

      expect(apiClient.delete).toHaveBeenCalledWith('/users/123');
    });
  });
});

describe('utility functions', () => {
  describe('formatUserName', () => {
    it('should format user name correctly', () => {
      expect(formatUserName(mockUser)).toBe('John Doe');
    });

    it('should handle empty names', () => {
      const userWithEmptyNames = { ...mockUser, firstName: '', lastName: '' };
      expect(formatUserName(userWithEmptyNames)).toBe('');
    });

    it('should handle missing lastName', () => {
      const userWithoutLastName = { ...mockUser, lastName: '' };
      expect(formatUserName(userWithoutLastName)).toBe('John');
    });
  });

  describe('formatUserStatus', () => {
    it('should format active status', () => {
      expect(formatUserStatus('active')).toBe('Active');
    });

    it('should format inactive status', () => {
      expect(formatUserStatus('inactive')).toBe('Inactive');
    });

    it('should format suspended status', () => {
      expect(formatUserStatus('suspended')).toBe('Suspended');
    });
  });

  describe('getStatusBadgeClasses', () => {
    it('should return green classes for active status', () => {
      expect(getStatusBadgeClasses('active')).toBe('bg-green-100 text-green-800 border-green-200');
    });

    it('should return gray classes for inactive status', () => {
      expect(getStatusBadgeClasses('inactive')).toBe('bg-gray-100 text-gray-800 border-gray-200');
    });

    it('should return red classes for suspended status', () => {
      expect(getStatusBadgeClasses('suspended')).toBe('bg-red-100 text-red-800 border-red-200');
    });
  });

  describe('formatDate', () => {
    it('should format Date object correctly', () => {
      const date = new Date('2024-01-15T10:30:00Z');
      const formatted = formatDate(date);
      expect(formatted).toMatch(/Jan 15, 2024/);
    });

    it('should format date string correctly', () => {
      const formatted = formatDate('2024-01-15T10:30:00Z');
      expect(formatted).toMatch(/Jan 15, 2024/);
    });

    it('should handle invalid dates', () => {
      expect(formatDate('invalid-date')).toBe('Invalid Date');
    });
  });
});
