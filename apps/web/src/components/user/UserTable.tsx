/**
 * User table component with pagination and filtering
 */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Table, { TableColumn } from '../ui/Table';
import Pagination from '../ui/Pagination';
import EmptyState from '../common/EmptyState';
import { userService, formatUserName, formatUserStatus, getStatusBadgeClasses, formatDate } from '../../services/user-service';
import type { User, UserListResponse } from '@/shared';

/**
 * User table props
 */
export interface UserTableProps {
  initialPage?: number;
  initialPageSize?: number;
  className?: string;
  onAddUser?: () => void;
  onViewUser?: (user: User) => void;
  onEditUser?: (user: User) => void;
}

/**
 * User table component
 */
const UserTable: React.FC<UserTableProps> = ({
  initialPage = 1,
  initialPageSize = 25,
  className = '',
  onAddUser,
  onViewUser,
  onEditUser,
}) => {
  const [data, setData] = useState<UserListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [sortColumn, setSortColumn] = useState<string>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  /**
   * Fetch users data
   */
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await userService.fetchUsers({
        page,
        pageSize,
        sortBy: sortColumn,
        sortOrder: sortDirection,
      });

      setData(response);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch users';
      setError(errorMessage);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortColumn, sortDirection]);

  /**
   * Load data on component mount and when dependencies change
   */
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  /**
   * Handle keyboard shortcuts
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl+N for adding new user
      if (event.ctrlKey && event.key === 'n') {
        event.preventDefault();
        if (onAddUser) {
          onAddUser();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onAddUser]);

  /**
   * Handle page change
   */
  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  /**
   * Handle page size change
   */
  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(1); // Reset to first page when changing page size
  };

  /**
   * Handle sorting
   */
  const handleSort = (column: string, direction: 'asc' | 'desc') => {
    setSortColumn(column);
    setSortDirection(direction);
    setPage(1); // Reset to first page when sorting
  };

  /**
   * Handle retry
   */
  const handleRetry = () => {
    fetchUsers();
  };

  /**
   * Table columns definition
   */
  const columns: TableColumn<User>[] = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (_, user) => (
        <button
          onClick={() => onViewUser && onViewUser(user)}
          className="font-medium text-gray-900 hover:text-blue-600 transition-colors cursor-pointer text-left"
          title="Click to view user details"
        >
          {formatUserName(user)}
        </button>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
      render: (email) => (
        <div className="text-gray-600">{email}</div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (status) => (
        <span
          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusBadgeClasses(status)}`}
        >
          {formatUserStatus(status)}
        </span>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (role) => (
        <div className="text-gray-600 capitalize">{role || 'N/A'}</div>
      ),
    },
    {
      key: 'department',
      label: 'Department',
      sortable: true,
      render: (department) => (
        <div className="text-gray-600">{department || 'N/A'}</div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Created',
      sortable: true,
      render: (createdAt) => (
        <div className="text-gray-600 text-sm">
          {formatDate(createdAt)}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      className: 'text-right',
      render: (_, user) => (
        <div className="flex items-center justify-end space-x-2">
          {onViewUser && (
            <button
              onClick={() => onViewUser(user)}
              className="inline-flex items-center px-2.5 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              title="View user details"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span className="ml-1">View</span>
            </button>
          )}
          {onEditUser && (
            <button
              onClick={() => onEditUser(user)}
              className="inline-flex items-center px-2.5 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              title="Edit user"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span className="ml-1">Edit</span>
            </button>
          )}
        </div>
      ),
    },
  ];

  /**
   * Error state
   */
  if (error && !loading) {
    return (
      <div className={`space-y-4 ${className}`}>
        <div className="bg-white rounded-lg shadow">
          <EmptyState
            icon={
              <svg
                className="mx-auto h-12 w-12 text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            }
            title="Error loading users"
            description={error}
            action={
              <button
                onClick={handleRetry}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Try again
              </button>
            }
          />
        </div>
      </div>
    );
  }

  /**
   * Loading state
   */
  if (loading) {
    return (
      <div className={`space-y-4 ${className}`}>
        <Table
          data={[]}
          columns={columns}
          loading={true}
        />
      </div>
    );
  }

  /**
   * Empty state
   */
  if (data && data.users.length === 0) {
    return (
      <div className={`space-y-4 ${className}`}>
        {/* Header with Add New User button */}
        {onAddUser && (
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Users</h1>
              <p className="mt-1 text-sm text-gray-600">
                Manage user accounts and information
              </p>
            </div>
            <button
              onClick={onAddUser}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              title="Add New User (Ctrl+N)"
            >
              <svg
                className="-ml-1 mr-2 h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
              Add New User
            </button>
          </div>
        )}
        
        <div className="bg-white rounded-lg shadow">
          <EmptyState
            icon={
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                />
              </svg>
            }
            title="No users found"
            description="There are no users in the system yet."
            action={
              onAddUser && (
                <button
                  onClick={onAddUser}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <svg
                    className="-ml-1 mr-2 h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  Add Your First User
                </button>
              )
            }
          />
        </div>
      </div>
    );
  }

  /**
   * Data state
   */
  if (data) {
    const totalPages = Math.ceil(data.total / pageSize);

    return (
      <div className={`space-y-4 ${className}`}>
        {/* Header with Add New User button */}
        {onAddUser && (
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Users</h1>
              <p className="mt-1 text-sm text-gray-600">
                Manage user accounts and information
              </p>
            </div>
            <button
              onClick={onAddUser}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              title="Add New User (Ctrl+N)"
            >
              <svg
                className="-ml-1 mr-2 h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
              Add New User
            </button>
          </div>
        )}
        
        <Table
          data={data.users}
          columns={columns}
          onSort={handleSort}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
        />
        {totalPages > 1 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            pageSize={pageSize}
            totalItems={data.total}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
      </div>
    );
  }

  return null;
};

export default UserTable;
