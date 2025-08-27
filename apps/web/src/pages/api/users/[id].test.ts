/**
 * Integration tests for /api/users/[id] endpoint
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createMocks } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';
import handler from './[id]';
import { getUserRepository } from '@/shared';

// Mock the shared package
vi.mock('@/shared', async () => {
  const actual = await vi.importActual('@/shared');
  return {
    ...actual,
    getUserRepository: vi.fn(),
  };
});

describe('/api/users/[id] endpoint', () => {
  let mockRepository: any;

  beforeEach(() => {
    vi.clearAllMocks();
    
    mockRepository = {
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      existsByEmail: vi.fn(),
    };
    
    (getUserRepository as any).mockReturnValue(mockRepository);
  });

  describe('GET /api/users/[id]', () => {
    it('should return user by ID', async () => {
      const mockUser = {
        id: '123',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        status: 'active',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRepository.findById.mockResolvedValue({
        data: mockUser,
        error: null,
      });

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        query: { id: '123' },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.data).toEqual(mockUser);
      expect(mockRepository.findById).toHaveBeenCalledWith('123');
    });

    it('should return 404 for non-existent user', async () => {
      mockRepository.findById.mockResolvedValue({
        data: null,
        error: null,
      });

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        query: { id: 'nonexistent' },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(404);
      const data = JSON.parse(res._getData());
      expect(data.error.code).toBe('NOT_FOUND');
    });

    it('should validate UUID format', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'GET',
        query: { id: 'invalid-uuid' },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('PUT /api/users/[id]', () => {
    it('should update user successfully', async () => {
      const existingUser = {
        id: '123',
        email: 'old@example.com',
        firstName: 'John',
        lastName: 'Doe',
        status: 'active',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updateData = {
        firstName: 'Jane',
        email: 'new@example.com',
      };

      const updatedUser = {
        ...existingUser,
        ...updateData,
        updatedAt: new Date(),
      };

      mockRepository.findById.mockResolvedValue({
        data: existingUser,
        error: null,
      });

      mockRepository.existsByEmail.mockResolvedValue({
        data: false,
        error: null,
      });

      mockRepository.update.mockResolvedValue({
        data: updatedUser,
        error: null,
      });

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'PUT',
        query: { id: '123' },
        headers: {
          'content-type': 'application/json',
        },
        body: updateData,
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.data).toEqual(updatedUser);
      expect(mockRepository.update).toHaveBeenCalledWith('123', updateData);
    });

    it('should check for email conflicts during update', async () => {
      const existingUser = {
        id: '123',
        email: 'old@example.com',
        firstName: 'John',
        lastName: 'Doe',
        status: 'active',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRepository.findById.mockResolvedValue({
        data: existingUser,
        error: null,
      });

      mockRepository.existsByEmail.mockResolvedValue({
        data: true,
        error: null,
      });

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'PUT',
        query: { id: '123' },
        headers: {
          'content-type': 'application/json',
        },
        body: { email: 'existing@example.com' },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(409);
      const data = JSON.parse(res._getData());
      expect(data.error.code).toBe('ALREADY_EXISTS');
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should return 404 for non-existent user', async () => {
      mockRepository.findById.mockResolvedValue({
        data: null,
        error: null,
      });

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'PUT',
        query: { id: 'nonexistent' },
        headers: {
          'content-type': 'application/json',
        },
        body: { firstName: 'Jane' },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(404);
      const data = JSON.parse(res._getData());
      expect(data.error.code).toBe('NOT_FOUND');
    });
  });

  describe('DELETE /api/users/[id]', () => {
    it('should delete user successfully', async () => {
      const existingUser = {
        id: '123',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        status: 'active',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRepository.findById.mockResolvedValue({
        data: existingUser,
        error: null,
      });

      mockRepository.delete.mockResolvedValue({
        data: true,
        error: null,
      });

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'DELETE',
        query: { id: '123' },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(204);
      expect(res._getData()).toBe('');
      expect(mockRepository.delete).toHaveBeenCalledWith('123');
    });

    it('should return 404 for non-existent user', async () => {
      mockRepository.findById.mockResolvedValue({
        data: null,
        error: null,
      });

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'DELETE',
        query: { id: 'nonexistent' },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(404);
      const data = JSON.parse(res._getData());
      expect(data.error.code).toBe('NOT_FOUND');
    });
  });

  describe('Method validation', () => {
    it('should reject unsupported methods', async () => {
      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: 'PATCH',
        query: { id: '123' },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.error.code).toBe('METHOD_NOT_ALLOWED');
      expect(res.getHeader('Allow')).toEqual(['GET', 'PUT', 'DELETE']);
    });
  });
});
