import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import UserTable from './UserTable';
import { userService } from '../../services/user-service';
import type { UserListResponse } from '@/shared';

// Mock the user service
vi.mock('../../services/user-service', () => ({
  userService: {
    fetchUsers: vi.fn(),
  },
  formatUserName: vi.fn((user) => `${user.firstName} ${user.lastName}`),
  formatUserStatus: vi.fn((status) => status.charAt(0).toUpperCase() + status.slice(1)),
  getStatusBadgeClasses: vi.fn(() => 'bg-green-100 text-green-800 border-green-200'),
  formatDate: vi.fn(() => 'Jan 15, 2024, 10:30 AM'),
}));

const mockUserListResponse: UserListResponse = {
  users: [
    {
      id: '1',
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      phone: '+1-555-0123',
      avatar: undefined,
      status: 'active',
      role: 'admin',
      department: 'Engineering',
      jobTitle: 'Software Engineer',
      dateOfBirth: undefined,
      address: undefined,
      city: undefined,
      country: undefined,
      notes: undefined,
      createdAt: new Date('2024-01-01T00:00:00Z'),
      updatedAt: new Date('2024-01-01T00:00:00Z'),
    },
    {
      id: '2',
      email: 'jane.smith@example.com',
      firstName: 'Jane',
      lastName: 'Smith',
      phone: undefined,
      avatar: undefined,
      status: 'inactive',
      role: 'user',
      department: 'Marketing',
      jobTitle: 'Marketing Manager',
      dateOfBirth: undefined,
      address: undefined,
      city: undefined,
      country: undefined,
      notes: undefined,
      createdAt: new Date('2024-01-02T00:00:00Z'),
      updatedAt: new Date('2024-01-02T00:00:00Z'),
    },
  ],
  total: 2,
  page: 1,
  pageSize: 25,
};

describe('UserTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render loading state initially', () => {
    vi.mocked(userService.fetchUsers).mockImplementation(() => new Promise(() => {}));

    render(<UserTable />);

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    // Should show loading skeleton rows
    expect(document.querySelectorAll('.animate-pulse')).toHaveLength(5);
  });

  it('should render user data when loaded', async () => {
    vi.mocked(userService.fetchUsers).mockResolvedValue(mockUserListResponse);

    render(<UserTable />);

    await waitFor(() => {
      expect(screen.getByText('john.doe@example.com')).toBeInTheDocument();
      expect(screen.getByText('jane.smith@example.com')).toBeInTheDocument();
    });

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('Engineering')).toBeInTheDocument();
    expect(screen.getByText('Marketing')).toBeInTheDocument();
  });

  it('should render empty state when no users', async () => {
    vi.mocked(userService.fetchUsers).mockResolvedValue({
      users: [],
      total: 0,
      page: 1,
      pageSize: 25,
    });

    render(<UserTable />);

    await waitFor(() => {
      expect(screen.getByText('No users found')).toBeInTheDocument();
    });

    expect(screen.getByText('There are no users in the system yet.')).toBeInTheDocument();
  });

  it('should render error state when fetch fails', async () => {
    vi.mocked(userService.fetchUsers).mockRejectedValue(new Error('API Error'));

    render(<UserTable />);

    await waitFor(() => {
      expect(screen.getByText('Error loading users')).toBeInTheDocument();
    });

    expect(screen.getByText('API Error')).toBeInTheDocument();
    expect(screen.getByText('Try again')).toBeInTheDocument();
  });

  it('should handle retry on error', async () => {
    vi.mocked(userService.fetchUsers)
      .mockRejectedValueOnce(new Error('API Error'))
      .mockResolvedValue(mockUserListResponse);

    render(<UserTable />);

    await waitFor(() => {
      expect(screen.getByText('Try again')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Try again'));

    await waitFor(() => {
      expect(screen.getByText('john.doe@example.com')).toBeInTheDocument();
    });
  });

  it('should handle pagination', async () => {
    const mockWithPagination: UserListResponse = {
      ...mockUserListResponse,
      total: 50,
    };

    vi.mocked(userService.fetchUsers).mockResolvedValue(mockWithPagination);

    render(<UserTable />);

    await waitFor(() => {
      expect(screen.getByText('Showing 1 to 2 of 50 results')).toBeInTheDocument();
    });

    // Should show pagination controls
    expect(screen.getByLabelText('Pagination')).toBeInTheDocument();
  });

  it('should handle page size change', async () => {
    const mockWithPagination: UserListResponse = {
      ...mockUserListResponse,
      total: 50,
    };

    vi.mocked(userService.fetchUsers).mockResolvedValue(mockWithPagination);

    render(<UserTable />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('25')).toBeInTheDocument();
    });

    const pageSizeSelect = screen.getByDisplayValue('25');
    fireEvent.change(pageSizeSelect, { target: { value: '10' } });

    await waitFor(() => {
      expect(userService.fetchUsers).toHaveBeenCalledWith(
        expect.objectContaining({ pageSize: 10, page: 1 })
      );
    });
  });

  it('should handle sorting', async () => {
    vi.mocked(userService.fetchUsers).mockResolvedValue(mockUserListResponse);

    render(<UserTable />);

    await waitFor(() => {
      expect(screen.getByText('Email')).toBeInTheDocument();
    });

    // Click on email column to sort
    fireEvent.click(screen.getByText('Email'));

    await waitFor(() => {
      expect(userService.fetchUsers).toHaveBeenCalledWith(
        expect.objectContaining({ sortBy: 'email', sortOrder: 'asc', page: 1 })
      );
    });
  });

  it('should display correct table headers', async () => {
    vi.mocked(userService.fetchUsers).mockResolvedValue(mockUserListResponse);

    render(<UserTable />);

    await waitFor(() => {
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByText('Status')).toBeInTheDocument();
      expect(screen.getByText('Role')).toBeInTheDocument();
      expect(screen.getByText('Department')).toBeInTheDocument();
      expect(screen.getByText('Created')).toBeInTheDocument();
    });
  });

  it('should handle null/undefined values gracefully', async () => {
    const userWithNulls: UserListResponse = {
      users: [
        {
          id: '1',
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
          phone: undefined,
          avatar: undefined,
          status: 'active',
          role: '',
          department: undefined,
          jobTitle: undefined,
          dateOfBirth: undefined,
          address: undefined,
          city: undefined,
          country: undefined,
          notes: undefined,
          createdAt: new Date('2024-01-01T00:00:00Z'),
          updatedAt: new Date('2024-01-01T00:00:00Z'),
        },
      ],
      total: 1,
      page: 1,
      pageSize: 25,
    };

    vi.mocked(userService.fetchUsers).mockResolvedValue(userWithNulls);

    render(<UserTable />);

    await waitFor(() => {
      expect(screen.getByText('test@example.com')).toBeInTheDocument();
    });

    // Should show N/A for empty role and department
    expect(screen.getAllByText('N/A')).toHaveLength(2);
  });
});
