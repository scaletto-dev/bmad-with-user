/**
 * Base API client configuration for frontend requests
 */

import type { ApiResponse } from '@/shared';

/**
 * API configuration
 */
export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
} as const;

/**
 * API error class for handling HTTP errors
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public requestId?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /**
   * Check if error is client error (4xx)
   */
  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  /**
   * Check if error is server error (5xx)
   */
  get isServerError(): boolean {
    return this.status >= 500;
  }

  /**
   * Get user-friendly error message
   */
  get userMessage(): string {
    switch (this.status) {
      case 400:
        return 'Invalid request. Please check your input and try again.';
      case 401:
        return 'You are not authorized to perform this action.';
      case 403:
        return 'Access forbidden. You do not have permission for this action.';
      case 404:
        return 'The requested resource was not found.';
      case 429:
        return 'Too many requests. Please wait a moment and try again.';
      case 500:
        return 'A server error occurred. Please try again later.';
      case 502:
      case 503:
      case 504:
        return 'Service temporarily unavailable. Please try again later.';
      default:
        return this.message || 'An unexpected error occurred. Please try again.';
    }
  }
}

/**
 * HTTP client with error handling and timeout
 */
export const apiClient = {
  /**
   * Perform GET request
   */
  get: async <T>(endpoint: string, params?: Record<string, string | number>): Promise<T> => {
    const url = new URL(`${API_CONFIG.baseUrl}${endpoint}`, window.location.origin);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, String(value));
      });
    }

    return apiClient.request<T>(url.toString(), {
      method: 'GET',
    });
  },

  /**
   * Perform POST request
   */
  post: async <T>(endpoint: string, data?: unknown): Promise<T> => {
    return apiClient.request<T>(`${API_CONFIG.baseUrl}${endpoint}`, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  },

  /**
   * Perform PUT request
   */
  put: async <T>(endpoint: string, data?: unknown): Promise<T> => {
    return apiClient.request<T>(`${API_CONFIG.baseUrl}${endpoint}`, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  },

  /**
   * Perform DELETE request
   */
  delete: async <T>(endpoint: string): Promise<T> => {
    return apiClient.request<T>(`${API_CONFIG.baseUrl}${endpoint}`, {
      method: 'DELETE',
    });
  },

  /**
   * Download file from endpoint
   */
  download: async (endpoint: string, params?: Record<string, string | number>, filename?: string): Promise<void> => {
    const url = new URL(`${API_CONFIG.baseUrl}${endpoint}`, window.location.origin);

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, String(value));
      });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

    try {
      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          ...API_CONFIG.headers,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        await apiClient.handleErrorResponse(response);
      }

      // Get filename from response headers or use provided filename
      const contentDisposition = response.headers.get('content-disposition');
      let downloadFilename = filename;

      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          downloadFilename = filenameMatch[1].replace(/['"]/g, '');
        }
      }

      // Create blob and download
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = downloadFilename || 'download.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up the object URL
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof ApiError) {
        throw error;
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new ApiError(408, 'TIMEOUT', 'Request timeout. Please try again.');
      }

      throw new ApiError(500, 'DOWNLOAD_ERROR', 'Failed to download file. Please try again.');
    }
  },

  /**
   * Generic request method with error handling
   */
  request: async <T>(url: string, options: RequestInit = {}): Promise<T> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...API_CONFIG.headers,
          ...options.headers,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        await apiClient.handleErrorResponse(response);
      }

      const apiResponse = await response.json() as ApiResponse<T>;
      
      // Handle API response format
      if (apiResponse.error) {
        throw new ApiError(
          response.status,
          apiResponse.error.code,
          apiResponse.error.message,
          apiResponse.error.requestId
        );
      }
      
      return apiResponse.data as T;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof ApiError) {
        throw error;
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new ApiError(408, 'TIMEOUT', 'Request timeout. Please try again.');
      }

      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new ApiError(0, 'NETWORK_ERROR', 'Network error. Please check your connection.');
      }

      throw new ApiError(500, 'UNKNOWN_ERROR', 'An unexpected error occurred.');
    }
  },

  /**
   * Handle error responses and throw appropriate ApiError
   */
  handleErrorResponse: async (response: Response): Promise<never> => {
    let errorData: ApiResponse | null = null;

    try {
      errorData = await response.json();
    } catch {
      // Response is not JSON, use status text
    }

    const code = errorData?.error?.code || 'HTTP_ERROR';
    const message = errorData?.error?.message || response.statusText || 'HTTP Error';
    const requestId = errorData?.error?.requestId;

    throw new ApiError(response.status, code, message, requestId);
  },
};
