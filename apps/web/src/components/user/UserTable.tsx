/**
 * User table component with pagination and filtering
 */
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Table, { TableColumn } from '../ui/Table';
import Pagination from '../ui/Pagination';
import EmptyState from '../common/EmptyState';
import ConfirmDialog from '../common/ConfirmDialog';
import { userService, formatUserName, formatUserStatus, getStatusBadgeClasses, formatDate } from '../../services/user-service';
import { apiClient } from '../../services/api-client';
import CsvImportModal from './CsvImportModal';
import { useDebounce } from '../../hooks';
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
  onDeleteUser?: (user: User) => void;
  onExportSuccess?: (filename: string) => void;
  onExportError?: (error: string) => void;
}

/**
 * User table component
 */
const UserTable: React.FC<UserTableProps> = ({
  initialPage = 1,
  initialPageSize = 10,
  className = '',
  onAddUser,
  onViewUser,
  onEditUser,
  onDeleteUser,
  onExportSuccess,
  onExportError,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [data, setData] = useState<UserListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [sortColumn, setSortColumn] = useState<string>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Search state - initialize from URL parameters
  const [searchInput, setSearchInput] = useState<string>(() => {
    return searchParams.get('search') || '';
  });
  const debouncedSearch = useDebounce(searchInput, 300);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Delete confirmation state
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Export state
  const [isExporting, setIsExporting] = useState(false);

  // Import state
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Screen reader announcements
  const [searchAnnouncement, setSearchAnnouncement] = useState<string>('');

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
        search: debouncedSearch || undefined,
      });

      setData(response);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch users';
      setError(errorMessage);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortColumn, sortDirection, debouncedSearch]);

  /**
   * Load data on component mount and when dependencies change
   */
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  /**
   * Update URL when search changes
   */
  useEffect(() => {
    const currentSearch = searchParams.get('search') || '';
    if (searchInput !== currentSearch) {
      const newSearchParams = new URLSearchParams(searchParams.toString());

      if (searchInput.trim()) {
        newSearchParams.set('search', searchInput);
      } else {
        newSearchParams.delete('search');
      }

      // Reset to page 1 when search changes
      if (searchInput !== currentSearch) {
        newSearchParams.set('page', '1');
        setPage(1);
      }

      const newSearch = newSearchParams.toString();
      const newUrl = newSearch ? `?${newSearch}` : '';

      // Use replace to avoid adding history entries for every keystroke
      router.replace(newUrl, { scroll: false });
    }
  }, [searchInput, searchParams, router]);

  /**
   * Handle keyboard shortcuts
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Prevent shortcuts when dialog is open
      if (userToDelete) return;

      // Only handle shortcuts when not in an input/textarea (except for search input)
      const isInInput = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement;
      const isInSearchInput = event.target === searchInputRef.current;

      // Allow shortcuts in search input, block others in inputs
      if (isInInput && !isInSearchInput) {
        return;
      }

      // Ctrl+F or / for focusing search input
      if ((event.ctrlKey && event.key === 'f') || event.key === '/') {
        event.preventDefault();
        handleFocusSearch();
      }

      // Ctrl+N for adding new user
      if (event.ctrlKey && event.key === 'n') {
        event.preventDefault();
        if (onAddUser) {
          onAddUser();
        }
      }

      // Delete key for deleting selected user
      if (event.key === 'Delete' && selectedUserId && onDeleteUser && data) {
        event.preventDefault();
        const userToDelete = data.users.find(u => u.id === selectedUserId);
        if (userToDelete) {
          handleDeleteUser(userToDelete);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onAddUser, onDeleteUser, selectedUserId, userToDelete, data]);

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
   * Handle delete user request
   */
  const handleDeleteUser = (user: User) => {
    setUserToDelete(user);
  };

  /**
   * Handle delete confirmation
   */
  const handleDeleteConfirm = async () => {
    if (!userToDelete || !onDeleteUser) return;

    try {
      setIsDeleting(true);
      
      // Call the delete service
      await userService.deleteUser(userToDelete.id);
      
      // Remove user from local state immediately
      if (data) {
        const updatedUsers = data.users.filter(u => u.id !== userToDelete.id);
        setData({
          ...data,
          users: updatedUsers,
          total: data.total - 1,
        });
      }
      
      // Call parent callback for additional handling (like notifications)
      onDeleteUser(userToDelete);
      
      // Close dialog
      setUserToDelete(null);
      
    } catch (error) {
      // Close dialog and let the error bubble up to show error notifications
      setUserToDelete(null);
      
      // For now, just log the error - parent component should handle error notifications
      console.error('Failed to delete user:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  /**
   * Handle delete cancellation
   */
  const handleDeleteCancel = () => {
    if (!isDeleting) {
      setUserToDelete(null);
    }
  };

  /**
   * Handle CSV export
   */
  const handleExport = async () => {
    try {
      setIsExporting(true);

      // Build export parameters (include current filters if needed)
      const exportParams: Record<string, string | number> = {
        format: 'csv',
      };

      // Add current search/filter if they exist
      // Note: For this implementation, we'll export all users
      // In a more advanced version, we could export filtered results

      await apiClient.download('/users/export', exportParams);

      // Call success callback if provided
      if (onExportSuccess) {
        const timestamp = new Date().toISOString().slice(0, 10);
        const filename = `users_export_${timestamp}.csv`;
        onExportSuccess(filename);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Export failed. Please try again.';

      // Call error callback if provided
      if (onExportError) {
        onExportError(errorMessage);
      } else {
        // Log error for debugging
        console.error('Export error:', error);
      }
    } finally {
      setIsExporting(false);
    }
  };

  /**
   * Handle import modal open
   */
  const handleImportClick = () => {
    setIsImportModalOpen(true);
  };

  /**
   * Handle import modal close
   */
  const handleImportModalClose = () => {
    setIsImportModalOpen(false);
  };

  /**
   * Handle import success
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
  const handleImportSuccess = (_result: any) => {
    // Refresh the user list to show newly imported users
    // Don't close modal here - let user see results and close manually
    fetchUsers();
  };

  /**
   * Handle import error
   */
  const handleImportError = (error: string) => {
    // Log error for debugging
    console.error('Import error:', error);
  };

  /**
   * Handle search input change
   */
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(event.target.value);
  };

  /**
   * Handle clear search
   */
  const handleClearSearch = () => {
    setSearchInput('');
    // Focus back to search input
    searchInputRef.current?.focus();
  };

  /**
   * Handle search input focus
   */
  const handleFocusSearch = () => {
    searchInputRef.current?.focus();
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
        <div 
          className="flex items-center justify-end space-x-2"
          onClick={() => setSelectedUserId(user.id)}
          onFocus={() => setSelectedUserId(user.id)}
        >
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
          {onDeleteUser && (
            <button
              onClick={() => handleDeleteUser(user)}
              disabled={isDeleting}
              className="inline-flex items-center px-2.5 py-1.5 border border-red-300 shadow-sm text-xs font-medium rounded text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Delete user (Delete key)"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              <span className="ml-1">Delete</span>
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
      <>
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

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          isOpen={!!userToDelete}
          title="Delete User"
          message={`Are you sure you want to permanently delete ${userToDelete ? formatUserName(userToDelete) : ''}? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          variant="danger"
          loading={isDeleting}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />

        {/* CSV Import Modal */}
        <CsvImportModal
          isOpen={isImportModalOpen}
          onClose={handleImportModalClose}
          onSuccess={handleImportSuccess}
          onError={handleImportError}
        />
      </>
    );
  }

  /**
   * Loading state
   */
  if (loading) {
    return (
      <>
        <div className={`space-y-4 ${className}`}>
          <Table
            data={[]}
            columns={columns}
            loading={true}
          />
        </div>

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          isOpen={!!userToDelete}
          title="Delete User"
          message={`Are you sure you want to permanently delete ${userToDelete ? formatUserName(userToDelete) : ''}? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          variant="danger"
          loading={isDeleting}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />

        {/* CSV Import Modal */}
        <CsvImportModal
          isOpen={isImportModalOpen}
          onClose={handleImportModalClose}
          onSuccess={handleImportSuccess}
          onError={handleImportError}
        />
      </>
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
            <div className="flex items-center space-x-3">
              <button
                onClick={handleImportClick}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                title="Import users from CSV"
              >
                <svg
                  className="-ml-1 mr-2 h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                Import CSV
              </button>
              {onAddUser && (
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
              )}
            </div>
          </div>
        )}

        {/* Search input section for empty state */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-5 w-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              ref={searchInputRef}
              type="text"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search by name or email"
              className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              aria-label="Search users by name or email"
            />
            {searchInput && (
              <button
                onClick={handleClearSearch}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                title="Clear search"
                aria-label="Clear search input"
              >
                <svg
                  className="h-5 w-5 text-gray-400 hover:text-gray-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>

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
            title={debouncedSearch ? "No users found" : "No users found"}
            description={debouncedSearch ? `No users match your search "${debouncedSearch}". Try adjusting your search terms.` : "There are no users in the system yet."}
            action={
              debouncedSearch ? (
                <button
                  onClick={handleClearSearch}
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
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                  Clear Search
                </button>
              ) : onAddUser ? (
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
              ) : null
            }
          />
        </div>

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          isOpen={!!userToDelete}
          title="Delete User"
          message={`Are you sure you want to permanently delete ${userToDelete ? formatUserName(userToDelete) : ''}? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          variant="danger"
          loading={isDeleting}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />

        {/* CSV Import Modal */}
        <CsvImportModal
          isOpen={isImportModalOpen}
          onClose={handleImportModalClose}
          onSuccess={handleImportSuccess}
          onError={handleImportError}
        />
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
        {/* Header with search and action buttons */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Users</h1>
              <p className="mt-1 text-sm text-gray-600">
                Manage user accounts and information
              </p>
            </div>
            <div className="flex items-center space-x-3">
            <button
              onClick={handleImportClick}
              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              title="Import users from CSV"
            >
              <svg
                className="-ml-1 mr-2 h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              Import CSV
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Export users to CSV"
            >
              {isExporting ? (
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              ) : (
                <svg
                  className="-ml-1 mr-2 h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              )}
              {isExporting ? 'Exporting...' : 'Export CSV'}
            </button>
            {onAddUser && (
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
            )}
          </div>
        </div>

        {/* Search input section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-5 w-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              ref={searchInputRef}
              type="text"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search by name or email"
              className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              aria-label="Search users by name or email"
            />
            {searchInput && (
              <button
                onClick={handleClearSearch}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                title="Clear search"
                aria-label="Clear search input"
              >
                <svg
                  className="h-5 w-5 text-gray-400 hover:text-gray-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
          {data && (
            <div className="text-sm text-gray-600">
              {debouncedSearch ? (
                <>
                  Showing {data.users.length} of {data.total} users matching "{debouncedSearch}"
                </>
              ) : (
                <>
                  Showing {data.users.length} of {data.total} users
                </>
              )}
            </div>
          )}
        </div>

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
        
        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          isOpen={!!userToDelete}
          title="Delete User"
          message={`Are you sure you want to permanently delete ${userToDelete ? formatUserName(userToDelete) : ''}? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          variant="danger"
          loading={isDeleting}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />

        {/* CSV Import Modal */}
        <CsvImportModal
          isOpen={isImportModalOpen}
          onClose={handleImportModalClose}
          onSuccess={handleImportSuccess}
          onError={handleImportError}
        />
      </div>
      </div>
    );
  }
};

export default UserTable;
