import React, { useState, useEffect } from 'react';
import { 
  UpdateUserRequest, 
  User, 
  updateUserValidationSchema 
} from '@/shared';

interface UserEditFormProps {
  user: User;
  onSubmit: (data: UpdateUserRequest) => void;
  onCancel: () => void;
  loading?: boolean;
}

interface FormData {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  status: 'active' | 'inactive' | 'suspended';
  role: string;
  department?: string;
  jobTitle?: string;
  dateOfBirth?: string;
  address?: string;
  city?: string;
  country?: string;
  notes?: string;
}

const UserEditForm: React.FC<UserEditFormProps> = ({
  user,
  onSubmit,
  onCancel,
  loading = false
}) => {
  const [formData, setFormData] = useState<FormData>({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    avatar: '',
    status: 'active',
    role: 'user',
    department: '',
    jobTitle: '',
    dateOfBirth: '',
    address: '',
    city: '',
    country: '',
    notes: ''
  });

  const [originalData, setOriginalData] = useState<FormData>({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    avatar: '',
    status: 'active',
    role: 'user',
    department: '',
    jobTitle: '',
    dateOfBirth: '',
    address: '',
    city: '',
    country: '',
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Helper function to format date for input
  const formatDateForInput = (date?: Date | string): string => {
    if (!date) return '';
    if (typeof date === 'string') {
      // If it's already a date string in YYYY-MM-DD format, return as is
      if (date.match(/^\d{4}-\d{2}-\d{2}$/)) {
        return date;
      }
      // Otherwise convert to Date first
      date = new Date(date);
    }
    return date.toISOString().split('T')[0];
  };

  // Initialize form with user data
  useEffect(() => {
    const userData = {
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || '',
      avatar: user.avatar || '',
      status: user.status,
      role: user.role,
      department: user.department || '',
      jobTitle: user.jobTitle || '',
      dateOfBirth: user.dateOfBirth ? formatDateForInput(user.dateOfBirth) : '',
      address: user.address || '',
      city: user.city || '',
      country: user.country || '',
      notes: user.notes || ''
    };
    
    setFormData(userData);
    setOriginalData(userData);
  }, [user]);

  // Check if a field has been modified
  const isFieldModified = (field: keyof FormData): boolean => {
    return formData[field] !== originalData[field];
  };

  // Check if any field has been modified
  const hasModifications = (): boolean => {
    return Object.keys(formData).some(key => 
      formData[key as keyof FormData] !== originalData[key as keyof FormData]
    );
  };

  const handleInputChange = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const value = e.target.value;
    setFormData((prev: FormData) => ({
      ...prev,
      [field]: field === 'status' ? value as 'active' | 'inactive' | 'suspended' : value
    }));

    // Clear field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleDateChange = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setFormData((prev: FormData) => ({
      ...prev,
      [field]: value || undefined
    }));

    // Clear field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = (): boolean => {
    try {
      updateUserValidationSchema.parse({ ...formData, id: user.id });
      setErrors({});
      return true;
    } catch (error: unknown) {
      const fieldErrors: Record<string, string> = {};
      
      if (error && typeof error === 'object' && 'errors' in error) {
        const zodError = error as { errors: Array<{ path: string[]; message: string }> };
        zodError.errors.forEach((err) => {
          if (err.path && err.path.length > 0) {
            fieldErrors[err.path[0]] = err.message;
          }
        });
      }
      
      setErrors(fieldErrors);
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Only submit modified fields
    const modifiedData: Record<string, string | undefined> = {};
    Object.keys(formData).forEach(key => {
      const fieldKey = key as keyof FormData;
      if (formData[fieldKey] !== originalData[fieldKey]) {
        modifiedData[fieldKey] = formData[fieldKey];
      }
    });

    onSubmit({ ...modifiedData, id: user.id } as UpdateUserRequest);
  };

  const getFieldClasses = (field: keyof FormData, hasError: boolean = false) => {
    const baseClasses = "w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";
    const errorClasses = hasError ? "border-red-300 bg-red-50" : "border-gray-300";
    const modifiedClasses = isFieldModified(field) ? "ring-2 ring-yellow-200 border-yellow-400" : "";
    
    return `${baseClasses} ${errorClasses} ${modifiedClasses}`;
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white shadow-lg rounded-lg p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Edit User</h2>
          <p className="text-sm text-gray-600 mt-1">
            Update user information. Modified fields are highlighted.
          </p>
          {hasModifications() && (
            <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                <span className="font-medium">Changes detected:</span> You have unsaved modifications.
              </p>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Information Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">
                Personal Information
              </h3>
              
              {/* First Name */}
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                  First Name *
                  {isFieldModified('firstName') && (
                    <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
                  )}
                </label>
                <input
                  type="text"
                  id="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange('firstName')}
                  className={getFieldClasses('firstName', !!errors.firstName)}
                  disabled={loading}
                  placeholder="Enter first name"
                />
                {errors.firstName && (
                  <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name *
                  {isFieldModified('lastName') && (
                    <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
                  )}
                </label>
                <input
                  type="text"
                  id="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange('lastName')}
                  className={getFieldClasses('lastName', !!errors.lastName)}
                  disabled={loading}
                  placeholder="Enter last name"
                />
                {errors.lastName && (
                  <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                  {isFieldModified('email') && (
                    <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
                  )}
                </label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={handleInputChange('email')}
                  className={getFieldClasses('email', !!errors.email)}
                  disabled={loading}
                  placeholder="Enter email address"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                  {isFieldModified('phone') && (
                    <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
                  )}
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={formData.phone}
                  onChange={handleInputChange('phone')}
                  className={getFieldClasses('phone', !!errors.phone)}
                  disabled={loading}
                  placeholder="Enter phone number"
                />
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                )}
              </div>

              {/* Date of Birth */}
              <div>
                <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700 mb-1">
                  Date of Birth
                  {isFieldModified('dateOfBirth') && (
                    <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
                  )}
                </label>
                <input
                  type="date"
                  id="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleDateChange('dateOfBirth')}
                  className={getFieldClasses('dateOfBirth', !!errors.dateOfBirth)}
                  disabled={loading}
                />
                {errors.dateOfBirth && (
                  <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth}</p>
                )}
              </div>

              {/* Avatar URL */}
              <div>
                <label htmlFor="avatar" className="block text-sm font-medium text-gray-700 mb-1">
                  Avatar URL
                  {isFieldModified('avatar') && (
                    <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
                  )}
                </label>
                <input
                  type="url"
                  id="avatar"
                  value={formData.avatar}
                  onChange={handleInputChange('avatar')}
                  className={getFieldClasses('avatar', !!errors.avatar)}
                  disabled={loading}
                  placeholder="Enter avatar image URL"
                />
                {errors.avatar && (
                  <p className="mt-1 text-sm text-red-600">{errors.avatar}</p>
                )}
              </div>
            </div>

            {/* Administrative Information Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">
                Administrative Information
              </h3>

              {/* Status */}
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  Status *
                  {isFieldModified('status') && (
                    <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
                  )}
                </label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={handleInputChange('status')}
                  className={getFieldClasses('status', !!errors.status)}
                  disabled={loading}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
                {errors.status && (
                  <p className="mt-1 text-sm text-red-600">{errors.status}</p>
                )}
              </div>

              {/* Role */}
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                  Role *
                  {isFieldModified('role') && (
                    <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
                  )}
                </label>
                <input
                  type="text"
                  id="role"
                  value={formData.role}
                  onChange={handleInputChange('role')}
                  className={getFieldClasses('role', !!errors.role)}
                  disabled={loading}
                  placeholder="Enter user role"
                />
                {errors.role && (
                  <p className="mt-1 text-sm text-red-600">{errors.role}</p>
                )}
              </div>

              {/* Department */}
              <div>
                <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">
                  Department
                  {isFieldModified('department') && (
                    <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
                  )}
                </label>
                <input
                  type="text"
                  id="department"
                  value={formData.department}
                  onChange={handleInputChange('department')}
                  className={getFieldClasses('department', !!errors.department)}
                  disabled={loading}
                  placeholder="Enter department"
                />
                {errors.department && (
                  <p className="mt-1 text-sm text-red-600">{errors.department}</p>
                )}
              </div>

              {/* Job Title */}
              <div>
                <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-700 mb-1">
                  Job Title
                  {isFieldModified('jobTitle') && (
                    <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
                  )}
                </label>
                <input
                  type="text"
                  id="jobTitle"
                  value={formData.jobTitle}
                  onChange={handleInputChange('jobTitle')}
                  className={getFieldClasses('jobTitle', !!errors.jobTitle)}
                  disabled={loading}
                  placeholder="Enter job title"
                />
                {errors.jobTitle && (
                  <p className="mt-1 text-sm text-red-600">{errors.jobTitle}</p>
                )}
              </div>

              {/* Address */}
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                  {isFieldModified('address') && (
                    <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
                  )}
                </label>
                <input
                  type="text"
                  id="address"
                  value={formData.address}
                  onChange={handleInputChange('address')}
                  className={getFieldClasses('address', !!errors.address)}
                  disabled={loading}
                  placeholder="Enter address"
                />
                {errors.address && (
                  <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                )}
              </div>

              {/* City */}
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                  City
                  {isFieldModified('city') && (
                    <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
                  )}
                </label>
                <input
                  type="text"
                  id="city"
                  value={formData.city}
                  onChange={handleInputChange('city')}
                  className={getFieldClasses('city', !!errors.city)}
                  disabled={loading}
                  placeholder="Enter city"
                />
                {errors.city && (
                  <p className="mt-1 text-sm text-red-600">{errors.city}</p>
                )}
              </div>

              {/* Country */}
              <div>
                <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                  Country
                  {isFieldModified('country') && (
                    <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
                  )}
                </label>
                <input
                  type="text"
                  id="country"
                  value={formData.country}
                  onChange={handleInputChange('country')}
                  className={getFieldClasses('country', !!errors.country)}
                  disabled={loading}
                  placeholder="Enter country"
                />
                {errors.country && (
                  <p className="mt-1 text-sm text-red-600">{errors.country}</p>
                )}
              </div>
            </div>
          </div>

          {/* Notes Section - Full Width */}
          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
              Notes
              {isFieldModified('notes') && (
                <span className="ml-1 text-yellow-600 text-xs">(modified)</span>
              )}
            </label>
            <textarea
              id="notes"
              value={formData.notes}
              onChange={handleInputChange('notes')}
              rows={4}
              className={getFieldClasses('notes', !!errors.notes)}
              disabled={loading}
              placeholder="Enter any additional notes about this user"
            />
            {errors.notes && (
              <p className="mt-1 text-sm text-red-600">{errors.notes}</p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !hasModifications()}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserEditForm;
