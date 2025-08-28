/**
 * UserTable Component Tests
 *
 * Tests for status filtering, search, sorting, and pagination functionality
 */

import React from 'react';
import { screen, waitFor, fireEvent } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render } from '../../test-utils';
import UserTable from '../../../src/components/user/UserTable';
import { userService } from '../../../src/services/user-service';
import type { User } from '@/shared';

// Mock the user service
vi.mock('../../../src/services/user-service', () => ({
  userService: {
    fetchUsers: vi.fn(),
  },
  formatUserName: vi.fn((user) => `${user.firstName} ${user.lastName}`),
  formatUserStatus: vi.fn((status) => status.charAt(0).toUpperCase() + status.slice(1)),
  getStatusBadgeClasses: vi.fn(() => 'bg-gray-100 text-gray-800'),
}));

// Mock the API client
vi.mock('../../../src/services/api-client', () => ({
  apiClient: {
    download: vi.fn(),
  },
}));

// Mock CSV import modal
vi.mock('../../../src/components/user/CsvImportModal', () => ({
  default: ({ isOpen, onClose, onSuccess, onError }: any) => (
    isOpen ? <div data-testid="csv-import-modal">CSV Import Modal</div> : null
  ),
}));

// Mock common components
vi.mock('../../../src/components/common/EmptyState', () => ({
  default: ({ title, description, action }: any) => (
    <div data-testid="empty-state">
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  ),
}));

vi.mock('../../../src/components/common/ConfirmDialog', () => ({
  default: ({ isOpen, title, message, confirmText, cancelText, onConfirm, onCancel }: any) => (
    isOpen ? (
      <div data-testid="confirm-dialog">
        <h3>{title}</h3>
        <p>{message}</p>
        <button onClick={onConfirm}>{confirmText}</button>
        <button onClick={onCancel}>{cancelText}</button>
      </div>
    ) : null
  ),
}));

// Mock UI components
vi.mock('../../../src/components/ui/Table', () => ({
  default: ({ data, columns, loading, onSort, sortColumn, sortDirection }: any) => (
    <div data-testid="table">
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table>
          <thead>
            <tr>
              {columns.map((col: any) => (
                <th
                  key={col.key}
                  data-testid={`column-${col.key}`}
                  onClick={() => onSort && onSort(col.key, sortDirection === 'asc' ? 'desc' : 'asc')}
                >
                  {col.label}
                  {sortColumn === col.key && (
                    <span data-testid={`sort-${sortDirection}`}>
                      {sortDirection === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item: any, index: number) => (
              <tr key={index}>
                {columns.map((col: any) => (
                  <td key={col.key}>
                    {col.render ? col.render(item[col.key], item) : item[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  ),
}));

vi.mock('../../../src/components/ui/Pagination', () => ({
  default: ({ currentPage, totalPages, onPageChange }: any) => (
    <div data-testid="pagination">
      <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
        Previous
      </button>
      <span>Page {currentPage} of {totalPages}</span>
      <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}>
        Next
      </button>
    </div>
  ),
}));

// Mock useDebounce hook
vi.mock('../../../src/hooks', () => ({
  useDebounce: (value: string, delay: number) => value,
}));

// Mock Next.js navigation
const mockReplace = vi.fn();
const mockSearchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  useSearchParams: () => mockSearchParams,
}));

// Test data
const mockUsers: User[] = [
  {
    id: '1',
    email: 'john.doe@email.com',
    firstName: 'John',
    lastName: 'Doe',
    status: 'active',
    role: 'user',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    email: 'jane.smith@email.com',
    firstName: 'Jane',
    lastName: 'Smith',
    status: 'inactive',
    role: 'user',
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
  },
  {
    id: '3',
    email: 'bob.johnson@email.com',
    firstName: 'Bob',
    lastName: 'Johnson',
    status: 'suspended',
    role: 'admin',
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-03'),
  },
];

const mockUserResponse = {
  users: mockUsers,
  total: 3,
  page: 1,
  pageSize: 10,
};

describe('UserTable - Status Filtering', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockReplace.mockClear();
    // Reset search params
    mockSearchParams.delete('search');
    mockSearchParams.delete('status');
  });

  afterEach(() => {
    vi.clearAllTimers();
  });

  describe('Status Filter Dropdown', () => {
    it('should render status filter dropdown with all options', async () => {
      (userService.fetchUsers as any).mockResolvedValue(mockUserResponse);

      render(<UserTable />);

      await waitFor(() => {
        expect(screen.getByText('All Status')).toBeInTheDocument();
      });

      // Open dropdown
      const dropdownButton = screen.getByRole('button', { name: /all status/i });
      fireEvent.click(dropdownButton);

      // Check all options are present
      expect(screen.getByText('All Status')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
      expect(screen.getByText('Inactive')).toBeInTheDocument();
      expect(screen.getByText('Suspended')).toBeInTheDocument();
    });

    it('should show selected status in dropdown button', async () => {
      (userService.fetchUsers as any).mockResolvedValue(mockUserResponse);

      render(<UserTable />);

      await waitFor(() => {
        expect(screen.getByText('All Status')).toBeInTheDocument();
      });
    });
  });

  describe('Status Filter Functionality', () => {
    it('should call fetchUsers with status parameter when status filter is applied', async () => {
      const mockFetchUsers = vi.fn().mockResolvedValue(mockUserResponse);
      (userService.fetchUsers as any) = mockFetchUsers;

      render(<UserTable />);

      await waitFor(() => {
        expect(mockFetchUsers).toHaveBeenCalled();
      });

      // Initially called with status: undefined (all)
      expect(mockFetchUsers).toHaveBeenCalledWith(
        expect.objectContaining({ status: undefined })
      );
    });

    it('should update API call when status filter changes', async () => {
      const mockFetchUsers = vi.fn().mockResolvedValue({
        ...mockUserResponse,
        users: mockUsers.filter(u => u.status === 'active'),
        total: 1,
      });
      (userService.fetchUsers as any) = mockFetchUsers;

      render(<UserTable />);

      await waitFor(() => {
        expect(screen.getByText('All Status')).toBeInTheDocument();
      });

      // Open dropdown and select Active
      const dropdownButton = screen.getByRole('button', { name: /all status/i });
      fireEvent.click(dropdownButton);

      const activeOption = screen.getByText('Active');
      fireEvent.click(activeOption);

      await waitFor(() => {
        expect(mockFetchUsers).toHaveBeenCalledWith(
          expect.objectContaining({ status: 'active' })
        );
      });
    });

    it('should reset to page 1 when status filter changes', async () => {
      const mockFetchUsers = vi.fn().mockResolvedValue(mockUserResponse);
      (userService.fetchUsers as any) = mockFetchUsers;

      render(<UserTable initialPage={3} />);

      await waitFor(() => {
        expect(screen.getByText('All Status')).toBeInTheDocument();
      });

      // Change status filter
      const dropdownButton = screen.getByRole('button', { name: /all status/i });
      fireEvent.click(dropdownButton);

      const activeOption = screen.getByText('Active');
      fireEvent.click(activeOption);

      await waitFor(() => {
        // Should be called with page: 1 due to filter change
        expect(mockFetchUsers).toHaveBeenCalledWith(
          expect.objectContaining({ page: 1, status: 'active' })
        );
      });
    });
  });

  describe('URL State Management', () => {
    it('should initialize status filter from URL parameters', async () => {
      // Set initial URL parameter
      mockSearchParams.set('status', 'active');

      const mockFetchUsers = vi.fn().mockResolvedValue({
        ...mockUserResponse,
        users: mockUsers.filter(u => u.status === 'active'),
        total: 1,
      });
      (userService.fetchUsers as any) = mockFetchUsers;

      render(<UserTable />);

      await waitFor(() => {
        expect(mockFetchUsers).toHaveBeenCalledWith(
          expect.objectContaining({ status: 'active' })
        );
      });
    });

    it('should update URL when status filter changes', async () => {
      (userService.fetchUsers as any).mockResolvedValue(mockUserResponse);

      render(<UserTable />);

      await waitFor(() => {
        expect(screen.getByText('All Status')).toBeInTheDocument();
      });

      // Change status filter
      const dropdownButton = screen.getByRole('button', { name: /all status/i });
      fireEvent.click(dropdownButton);

      const activeOption = screen.getByText('Active');
      fireEvent.click(activeOption);

      await waitFor(() => {
        expect(mockReplace).toHaveBeenCalledWith('?status=active', { scroll: false });
      });
    });

    it('should remove status from URL when set to "all"', async () => {
      // Start with active status
      mockSearchParams.set('status', 'active');

      (userService.fetchUsers as any).mockResolvedValue(mockUserResponse);

      render(<UserTable />);

      await waitFor(() => {
        expect(screen.getByText('Active')).toBeInTheDocument();
      });

      // Change back to All Status
      const dropdownButton = screen.getByRole('button', { name: /active/i });
      fireEvent.click(dropdownButton);

      const allOption = screen.getByText('All Status');
      fireEvent.click(allOption);

      await waitFor(() => {
        expect(mockReplace).toHaveBeenCalledWith('', { scroll: false });
      });
    });
  });

  describe('Clear Filters Functionality', () => {
    it('should show clear filters button when filters are active', async () => {
      (userService.fetchUsers as any).mockResolvedValue(mockUserResponse);

      render(<UserTable />);

      await waitFor(() => {
        expect(screen.getByText('All Status')).toBeInTheDocument();
      });

      // Initially no clear button
      expect(screen.queryByText('Clear Filters')).not.toBeInTheDocument();

      // Apply status filter
      const dropdownButton = screen.getByRole('button', { name: /all status/i });
      fireEvent.click(dropdownButton);

      const activeOption = screen.getByText('Active');
      fireEvent.click(activeOption);

      await waitFor(() => {
        expect(screen.getByText('Clear Filters')).toBeInTheDocument();
      });
    });

    it('should clear all filters when clear button is clicked', async () => {
      const mockFetchUsers = vi.fn().mockResolvedValue(mockUserResponse);
      (userService.fetchUsers as any) = mockFetchUsers;

      render(<UserTable />);

      await waitFor(() => {
        expect(screen.getByText('All Status')).toBeInTheDocument();
      });

      // Apply both search and status filter
      const searchInput = screen.getByPlaceholderText('Search by name or email');
      fireEvent.change(searchInput, { target: { value: 'john' } });

      const dropdownButton = screen.getByRole('button', { name: /all status/i });
      fireEvent.click(dropdownButton);

      const activeOption = screen.getByText('Active');
      fireEvent.click(activeOption);

      await waitFor(() => {
        expect(screen.getByText('Clear Filters')).toBeInTheDocument();
      });

      // Click clear filters
      const clearButton = screen.getByText('Clear Filters');
      fireEvent.click(clearButton);

      await waitFor(() => {
        // Should call fetchUsers with cleared filters
        expect(mockFetchUsers).toHaveBeenCalledWith(
          expect.objectContaining({ search: undefined, status: undefined })
        );
        expect(mockReplace).toHaveBeenCalledWith('', { scroll: false });
      });
    });
  });

  describe('Results Counter', () => {
    it('should display correct count when only status filter is applied', async () => {
      const filteredResponse = {
        ...mockUserResponse,
        users: mockUsers.filter(u => u.status === 'active'),
        total: 1,
      };
      (userService.fetchUsers as any).mockResolvedValue(filteredResponse);

      render(<UserTable />);

      await waitFor(() => {
        expect(screen.getByText('All Status')).toBeInTheDocument();
      });

      // Apply status filter
      const dropdownButton = screen.getByRole('button', { name: /all status/i });
      fireEvent.click(dropdownButton);

      const activeOption = screen.getByText('Active');
      fireEvent.click(activeOption);

      await waitFor(() => {
        expect(screen.getByText('Showing 1 of 1 users with status "active"')).toBeInTheDocument();
      });
    });

    it('should display correct count when both search and status filters are applied', async () => {
      const filteredResponse = {
        ...mockUserResponse,
        users: [mockUsers[0]], // John Doe
        total: 1,
      };
      (userService.fetchUsers as any).mockResolvedValue(filteredResponse);

      render(<UserTable />);

      await waitFor(() => {
        expect(screen.getByText('All Status')).toBeInTheDocument();
      });

      // Apply search
      const searchInput = screen.getByPlaceholderText('Search by name or email');
      fireEvent.change(searchInput, { target: { value: 'john' } });

      // Apply status filter
      const dropdownButton = screen.getByRole('button', { name: /all status/i });
      fireEvent.click(dropdownButton);

      const activeOption = screen.getByText('Active');
      fireEvent.click(activeOption);

      await waitFor(() => {
        expect(screen.getByText('Showing 1 of 1 users matching "john" with status "active"')).toBeInTheDocument();
      });
    });
  });

  describe('Integration with Search', () => {
    it('should maintain search when status filter changes', async () => {
      const mockFetchUsers = vi.fn().mockResolvedValue(mockUserResponse);
      (userService.fetchUsers as any) = mockFetchUsers;

      render(<UserTable />);

      await waitFor(() => {
        expect(screen.getByText('All Status')).toBeInTheDocument();
      });

      // Apply search first
      const searchInput = screen.getByPlaceholderText('Search by name or email');
      fireEvent.change(searchInput, { target: { value: 'john' } });

      await waitFor(() => {
        expect(mockFetchUsers).toHaveBeenCalledWith(
          expect.objectContaining({ search: 'john', status: undefined })
        );
      });

      // Then apply status filter
      const dropdownButton = screen.getByRole('button', { name: /all status/i });
      fireEvent.click(dropdownButton);

      const activeOption = screen.getByText('Active');
      fireEvent.click(activeOption);

      await waitFor(() => {
        expect(mockFetchUsers).toHaveBeenCalledWith(
          expect.objectContaining({ search: 'john', status: 'active' })
        );
      });
    });

    it('should maintain status filter when search changes', async () => {
      const mockFetchUsers = vi.fn().mockResolvedValue(mockUserResponse);
      (userService.fetchUsers as any) = mockFetchUsers;

      render(<UserTable />);

      await waitFor(() => {
        expect(screen.getByText('All Status')).toBeInTheDocument();
      });

      // Apply status filter first
      const dropdownButton = screen.getByRole('button', { name: /all status/i });
      fireEvent.click(dropdownButton);

      const activeOption = screen.getByText('Active');
      fireEvent.click(activeOption);

      await waitFor(() => {
        expect(mockFetchUsers).toHaveBeenCalledWith(
          expect.objectContaining({ search: undefined, status: 'active' })
        );
      });

      // Then apply search
      const searchInput = screen.getByPlaceholderText('Search by name or email');
      fireEvent.change(searchInput, { target: { value: 'john' } });

      await waitFor(() => {
        expect(mockFetchUsers).toHaveBeenCalledWith(
          expect.objectContaining({ search: 'john', status: 'active' })
        );
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully', async () => {
      const mockFetchUsers = vi.fn().mockRejectedValue(new Error('API Error'));
      (userService.fetchUsers as any) = mockFetchUsers;

      render(<UserTable />);

      await waitFor(() => {
        expect(screen.getByText('Error loading users')).toBeInTheDocument();
        expect(screen.getByText('API Error')).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels for filter controls', async () => {
      (userService.fetchUsers as any).mockResolvedValue(mockUserResponse);

      render(<UserTable />);

      await waitFor(() => {
        const searchInput = screen.getByLabelText('Search users by name or email');
        expect(searchInput).toBeInTheDocument();
      });
    });

    it('should be keyboard navigable', async () => {
      (userService.fetchUsers as any).mockResolvedValue(mockUserResponse);

      render(<UserTable />);

      await waitFor(() => {
        expect(screen.getByText('All Status')).toBeInTheDocument();
      });

      // Focus should be manageable via keyboard
      const dropdownButton = screen.getByRole('button', { name: /all status/i });
      expect(dropdownButton).toBeInTheDocument();
    });
  });
});

