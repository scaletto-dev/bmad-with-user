/**
 * UserDetail component for displaying user information in organized sections
 */

import React, { useState, useEffect } from 'react';
import { User } from '@/shared';
import { LoadingSpinner } from '../common';
import ConfirmDialog from '../common/ConfirmDialog';

/**
 * UserDetail component props
 */
export interface UserDetailProps {
  userId: string;
  user?: User | null;
  loading?: boolean;
  error?: string | null;
  onClose: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

/**
 * Format date for display
 */
const formatDate = (date: Date | string | null | undefined): string => {
  if (!date) return 'Not provided';
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch {
    return 'Invalid date';
  }
};

/**
 * Format datetime for display (used for audit fields)
 */
const formatDateTime = (date: Date | string | null | undefined): string => {
  if (!date) return 'Not provided';
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return 'Invalid date';
  }
};

/**
 * Display field value with fallback for empty/null values
 */
const displayValue = (value: string | null | undefined): string => {
  return value && value.trim() ? value : 'Not provided';
};

/**
 * Field display component
 */
interface FieldProps {
  label: string;
  value: string | null | undefined;
  className?: string;
}

const Field: React.FC<FieldProps> = ({ label, value, className = '' }) => (
  <div className={`${className}`}>
    <dt className="text-sm font-medium text-gray-500">{label}</dt>
    <dd className="mt-1 text-sm text-gray-900">{displayValue(value)}</dd>
  </div>
);

/**
 * Status badge component
 */
const StatusBadge: React.FC<{ status: User['status'] }> = ({ status }) => {
  const statusColors = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
    suspended: 'bg-red-100 text-red-800'
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

/**
 * Avatar component with placeholder fallback
 */
const Avatar: React.FC<{ avatar?: string | null; firstName: string; lastName: string }> = ({ 
  avatar, 
  firstName, 
  lastName 
}) => {
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  if (avatar) {
    return (
      <div className="h-20 w-20 rounded-full bg-gray-200 flex items-center justify-center">
        <span className="text-xl font-medium text-gray-600">{initials}</span>
      </div>
    );
  }

  return (
    <div className="h-20 w-20 rounded-full bg-gray-200 flex items-center justify-center">
      <span className="text-xl font-medium text-gray-600">{initials}</span>
    </div>
  );
};

/**
 * UserDetail component
 */
const UserDetail: React.FC<UserDetailProps> = ({
  userId,
  user,
  loading = false,
  error = null,
  onClose,
  onEdit,
  onDelete
}) => {
  // Delete confirmation state
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Prevent shortcuts when dialog is open
      if (showDeleteDialog) return;
      
      // Delete key for deleting user
      if (event.key === 'Delete' && onDelete && user) {
        event.preventDefault();
        setShowDeleteDialog(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onDelete, user, showDeleteDialog]);

  // Handle delete request
  const handleDeleteRequest = () => {
    setShowDeleteDialog(true);
  };

  // Handle delete confirmation
  const handleDeleteConfirm = async () => {
    if (!onDelete) return;

    try {
      setIsDeleting(true);
      onDelete();
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  // Handle delete cancellation
  const handleDeleteCancel = () => {
    if (!isDeleting) {
      setShowDeleteDialog(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" message="Loading user details..." />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading User</h3>
        <p className="text-sm text-gray-500 mb-4">{error}</p>
        <button
          onClick={onClose}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Back to Users
        </button>
      </div>
    );
  }

  // User not found state
  if (!user) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">User Not Found</h3>
        <p className="text-sm text-gray-500 mb-4">The user with ID &quot;{userId}&quot; could not be found.</p>
        <button
          onClick={onClose}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Back to Users
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
      {/* Header with avatar and basic info */}
      <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Avatar 
              avatar={user.avatar} 
              firstName={user.firstName} 
              lastName={user.lastName} 
            />
            <div>
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                {user.firstName} {user.lastName}
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">{user.email}</p>
              <div className="mt-2">
                <StatusBadge status={user.status} />
              </div>
            </div>
          </div>
          <div className="flex space-x-3">
            {onEdit && (
              <button
                onClick={onEdit}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit
              </button>
            )}
            {onDelete && (
              <button
                onClick={handleDeleteRequest}
                disabled={isDeleting}
                className="inline-flex items-center px-4 py-2 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Delete user (Delete key)"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            )}
            <button
              onClick={onClose}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Personal Information Section */}
      <div className="px-4 py-5 sm:p-6">
        <h4 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h4>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
          <Field label="First Name" value={user.firstName} />
          <Field label="Last Name" value={user.lastName} />
          <Field label="Email Address" value={user.email} />
          <Field label="Phone Number" value={user.phone} />
          <Field label="Date of Birth" value={formatDate(user.dateOfBirth)} />
          <div className="sm:col-span-2">
            <Field label="Notes" value={user.notes} />
          </div>
        </dl>
      </div>

      {/* Contact Information Section */}
      <div className="px-4 py-5 sm:p-6 border-t border-gray-200">
        <h4 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h4>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
          <Field label="Address" value={user.address} />
          <Field label="City" value={user.city} />
          <Field label="Country" value={user.country} />
        </dl>
      </div>

      {/* Administrative Information Section */}
      <div className="px-4 py-5 sm:p-6 border-t border-gray-200">
        <h4 className="text-lg font-medium text-gray-900 mb-4">Administrative Information</h4>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
          <Field label="Role" value={user.role} />
          <Field label="Department" value={user.department} />
          <Field label="Job Title" value={user.jobTitle} />
          <div>
            <dt className="text-sm font-medium text-gray-500">Status</dt>
            <dd className="mt-1">
              <StatusBadge status={user.status} />
            </dd>
          </div>
        </dl>
      </div>

      {/* Audit Information Section */}
      <div className="px-4 py-4 sm:px-6 bg-gray-50 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Audit Information</h4>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Created</dt>
            <dd className="mt-1 text-sm text-gray-600">{formatDateTime(user.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Last Updated</dt>
            <dd className="mt-1 text-sm text-gray-600">{formatDateTime(user.updatedAt)}</dd>
          </div>
        </dl>
      </div>
      
      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete User"
        message={`Are you sure you want to permanently delete ${user.firstName} ${user.lastName}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        loading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  );
};

export default UserDetail;
