/**
 * Integration tests for /api/users endpoint
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createMocks } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';
import handler from './index';
import { getUserRepository, resetUserRepository } from '@/shared';

// Mock the shared package
vi.mock('@/shared', async () => {
  const actual = await vi.importActual('@/shared');
  return {
    ...actual,
    getUserRepository: vi.fn(),
    resetUserRepository: vi.fn(),
  };
});

describe('/api/users endpoint', () => {
  let mockRepository: any;

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Create mock repository
    mockRepository = {
      findMany: vi.fn(),
      create: vi.fn(),
      existsByEmail: vi.fn(),
    };
    
    (getUserRepository as any).mockReturnValue(mockRepository);
  });

  describe('GET /api/users', () => {
    it('should return paginated users successfully', async () => {
      const mockUsers = [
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

      mockRepository.findMany.mockResolvedValue({
        data: {
          items: mockUsers,
          total: 1,
          page: 1,
          pageSize: 25,
        },
        error: null,
      });

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        query: {
          page: '1',
          pageSize: '25',
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.data.users).toEqual(mockUsers);
      expect(data.data.total).toBe(1);
      expect(mockRepository.findMany).toHaveBeenCalledWith({
        page: 1,
        pageSize: 25,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });
    });

    it('should handle search and filter parameters', async () => {
      mockRepository.findMany.mockResolvedValue({
        data: {
          items: [],
          total: 0,
          page: 1,
          pageSize: 25,
        },
        error: null,
      });

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        query: {
          search: 'john',
          status: 'active',
          sortBy: 'email',
          sortOrder: 'asc',
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      expect(mockRepository.findMany).toHaveBeenCalledWith({
        page: 1,
        pageSize: 25,
        search: 'john',
        status: 'active',
        sortBy: 'email',
        sortOrder: 'asc',
      });
    });

    it('should handle repository errors', async () => {
      mockRepository.findMany.mockResolvedValue({
        data: null,
        error: {
          code: 'DATABASE_ERROR',
          message: 'Connection failed',
        },
      });

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(500);
      const data = JSON.parse(res._getData());
      expect(data.error.code).toBe('DATABASE_ERROR');
    });

    it('should validate query parameters', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        query: {
          page: 'invalid',
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/users', () => {
    it('should create a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
      };

      const createdUser = {
        id: '1',
        ...userData,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRepository.existsByEmail.mockResolvedValue({
        data: false,
        error: null,
      });

      mockRepository.create.mockResolvedValue({
        data: createdUser,
        error: null,
      });

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: userData,
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(201);
      const data = JSON.parse(res._getData());
      expect(data.data).toEqual(createdUser);
      expect(mockRepository.existsByEmail).toHaveBeenCalledWith(userData.email);
      expect(mockRepository.create).toHaveBeenCalledWith(userData);
    });

    it('should reject duplicate email', async () => {
      const userData = {
        email: 'existing@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
      };

      mockRepository.existsByEmail.mockResolvedValue({
        data: true,
        error: null,
      });

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: userData,
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(409);
      const data = JSON.parse(res._getData());
      expect(data.error.code).toBe('ALREADY_EXISTS');
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should validate required fields', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: {
          // Missing required fields
          firstName: 'John',
        },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('Method validation', () => {
    it('should reject unsupported methods', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'PATCH',
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.error.code).toBe('METHOD_NOT_ALLOWED');
      expect(res.getHeader('Allow')).toEqual(['GET', 'POST']);
    });
  });
});
