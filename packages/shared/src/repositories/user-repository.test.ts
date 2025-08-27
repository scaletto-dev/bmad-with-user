/**
 * UserRepository unit tests
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UserRepository } from './user-repository';
import { User, CreateUserRequest } from '../types/user.types';
import { TypedSupabaseClient } from '../config/database';

// Mock Supabase client
const mockSupabaseClient = {
  from: vi.fn(() => ({
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    or: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis(),
    single: vi.fn(),
  })),
} as unknown as TypedSupabaseClient;

describe('UserRepository', () => {
  let userRepository: UserRepository;
  let mockQuery: any;

  beforeEach(() => {
    vi.clearAllMocks();
    userRepository = new UserRepository(mockSupabaseClient);
    mockQuery = {
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      or: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      range: vi.fn().mockReturnThis(),
      single: vi.fn(),
    };
    
    (mockSupabaseClient.from as any).mockReturnValue(mockQuery);
  });

  describe('findMany', () => {
    it('should return paginated users with default options', async () => {
      const mockUsers: User[] = [
        {
          id: '1',
          email: 'test@example.com',
          firstName: 'John',
          lastName: 'Doe',
          status: 'active',
          role: 'user',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockQuery.select.mockResolvedValue({
        data: mockUsers,
        error: null,
        count: 1,
      });

      const result = await userRepository.findMany();

      expect(result.error).toBeNull();
      expect(result.data).toEqual({
        items: mockUsers,
        total: 1,
        page: 1,
        pageSize: 25,
      });

      expect(mockSupabaseClient.from).toHaveBeenCalledWith('users');
      expect(mockQuery.select).toHaveBeenCalledWith('*', { count: 'exact' });
      expect(mockQuery.order).toHaveBeenCalledWith('createdAt', { ascending: false });
      expect(mockQuery.range).toHaveBeenCalledWith(0, 24);
    });

    it('should apply search filter correctly', async () => {
      mockQuery.select.mockResolvedValue({
        data: [],
        error: null,
        count: 0,
      });

      await userRepository.findMany({ search: 'john' });

      expect(mockQuery.or).toHaveBeenCalledWith(
        'firstName.ilike.%john%,lastName.ilike.%john%,email.ilike.%john%'
      );
    });

    it('should apply status filter correctly', async () => {
      mockQuery.select.mockResolvedValue({
        data: [],
        error: null,
        count: 0,
      });

      await userRepository.findMany({ status: 'active' });

      expect(mockQuery.eq).toHaveBeenCalledWith('status', 'active');
    });

    it('should apply sorting correctly', async () => {
      mockQuery.select.mockResolvedValue({
        data: [],
        error: null,
        count: 0,
      });

      await userRepository.findMany({ sortBy: 'email', sortOrder: 'asc' });

      expect(mockQuery.order).toHaveBeenCalledWith('email', { ascending: true });
    });

    it('should apply pagination correctly', async () => {
      mockQuery.select.mockResolvedValue({
        data: [],
        error: null,
        count: 0,
      });

      await userRepository.findMany({ page: 2, pageSize: 10 });

      expect(mockQuery.range).toHaveBeenCalledWith(10, 19);
    });

    it('should handle database errors', async () => {
      const mockError = { code: 'CONNECTION_ERROR', message: 'Connection failed' };
      mockQuery.select.mockResolvedValue({
        data: null,
        error: mockError,
        count: null,
      });

      const result = await userRepository.findMany();

      expect(result.data).toBeNull();
      expect(result.error).toEqual({
        code: 'DATABASE_ERROR',
        message: 'Database operation failed',
        details: { originalError: 'Connection failed', code: 'CONNECTION_ERROR' },
      });
    });
  });

  describe('findById', () => {
    it('should return user by ID', async () => {
      const mockUser: User = {
        id: '1',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        status: 'active',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockQuery.single.mockResolvedValue({
        data: mockUser,
        error: null,
      });

      const result = await userRepository.findById('1');

      expect(result.error).toBeNull();
      expect(result.data).toEqual(mockUser);

      expect(mockQuery.select).toHaveBeenCalledWith('*');
      expect(mockQuery.eq).toHaveBeenCalledWith('id', '1');
      expect(mockQuery.single).toHaveBeenCalled();
    });

    it('should return null when user not found', async () => {
      mockQuery.single.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116' },
      });

      const result = await userRepository.findById('nonexistent');

      expect(result.error).toBeNull();
      expect(result.data).toBeNull();
    });

    it('should handle database errors', async () => {
      const mockError = { code: 'CONNECTION_ERROR', message: 'Connection failed' };
      mockQuery.single.mockResolvedValue({
        data: null,
        error: mockError,
      });

      const result = await userRepository.findById('1');

      expect(result.data).toBeNull();
      expect(result.error?.code).toBe('DATABASE_ERROR');
    });
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const userData: CreateUserRequest = {
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
      };

      const mockCreatedUser: User = {
        id: '1',
        ...userData,
        status: 'active',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockQuery.single.mockResolvedValue({
        data: mockCreatedUser,
        error: null,
      });

      const result = await userRepository.create(userData);

      expect(result.error).toBeNull();
      expect(result.data).toEqual(mockCreatedUser);

      expect(mockQuery.insert).toHaveBeenCalledWith(userData);
      expect(mockQuery.select).toHaveBeenCalled();
      expect(mockQuery.single).toHaveBeenCalled();
    });

    it('should handle duplicate email error', async () => {
      const userData: CreateUserRequest = {
        email: 'existing@example.com',
        firstName: 'John',
        lastName: 'Doe',
      };

      mockQuery.single.mockResolvedValue({
        data: null,
        error: { code: '23505', message: 'Duplicate key value' },
      });

      const result = await userRepository.create(userData);

      expect(result.data).toBeNull();
      expect(result.error?.code).toBe('DUPLICATE_ENTRY');
    });
  });

  describe('update', () => {
    it('should update an existing user', async () => {
      const updateData = { firstName: 'Jane' };
      const mockUpdatedUser: User = {
        id: '1',
        email: 'test@example.com',
        firstName: 'Jane',
        lastName: 'Doe',
        status: 'active',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockQuery.single.mockResolvedValue({
        data: mockUpdatedUser,
        error: null,
      });

      const result = await userRepository.update('1', updateData);

      expect(result.error).toBeNull();
      expect(result.data).toEqual(mockUpdatedUser);

      expect(mockQuery.update).toHaveBeenCalledWith(updateData);
      expect(mockQuery.eq).toHaveBeenCalledWith('id', '1');
      expect(mockQuery.select).toHaveBeenCalled();
      expect(mockQuery.single).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete a user by ID', async () => {
      mockQuery.delete.mockResolvedValue({
        error: null,
      });

      const result = await userRepository.delete('1');

      expect(result.error).toBeNull();
      expect(result.data).toBe(true);

      expect(mockQuery.delete).toHaveBeenCalled();
      expect(mockQuery.eq).toHaveBeenCalledWith('id', '1');
    });

    it('should handle deletion errors', async () => {
      const mockError = { code: 'FOREIGN_KEY_ERROR', message: 'Foreign key constraint' };
      mockQuery.delete.mockResolvedValue({
        error: mockError,
      });

      const result = await userRepository.delete('1');

      expect(result.data).toBeNull();
      expect(result.error?.code).toBe('DATABASE_ERROR');
    });
  });

  describe('existsByEmail', () => {
    it('should return true when user exists', async () => {
      mockQuery.single.mockResolvedValue({
        data: { id: '1' },
        error: null,
      });

      const result = await userRepository.existsByEmail('test@example.com');

      expect(result.error).toBeNull();
      expect(result.data).toBe(true);

      expect(mockQuery.select).toHaveBeenCalledWith('id');
      expect(mockQuery.eq).toHaveBeenCalledWith('email', 'test@example.com');
    });

    it('should return false when user does not exist', async () => {
      mockQuery.single.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116' },
      });

      const result = await userRepository.existsByEmail('nonexistent@example.com');

      expect(result.error).toBeNull();
      expect(result.data).toBe(false);
    });
  });

  describe('count', () => {
    it('should return total user count', async () => {
      mockQuery.select.mockResolvedValue({
        count: 42,
        error: null,
      });

      const result = await userRepository.count();

      expect(result.error).toBeNull();
      expect(result.data).toBe(42);

      expect(mockQuery.select).toHaveBeenCalledWith('*', { count: 'exact', head: true });
    });

    it('should handle count errors', async () => {
      mockQuery.select.mockResolvedValue({
        count: null,
        error: { code: 'CONNECTION_ERROR', message: 'Connection failed' },
      });

      const result = await userRepository.count();

      expect(result.data).toBeNull();
      expect(result.error?.code).toBe('DATABASE_ERROR');
    });
  });
});
