import React, { useState } from 'react';
import Modal from '../ui/Modal';
import UserForm from './UserForm';
import { userService } from '../../services/user-service';
import type { CreateUserRequest, UpdateUserRequest, User } from '@/shared';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: User;
  onSuccess?: (user: User) => void;
  onError?: (error: string) => void;
}

const UserFormModal: React.FC<UserFormModalProps> = ({
  isOpen,
  onClose,
  user,
  onSuccess,
  onError
}) => {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data: CreateUserRequest | UpdateUserRequest) => {
    try {
      setLoading(true);
      
      let savedUser: User;
      
      if (user) {
        // Update existing user
        const updateData = data as UpdateUserRequest;
        savedUser = await userService.updateUser(user.id, updateData);
      } else {
        // Create new user
        const createData = data as CreateUserRequest;
        savedUser = await userService.createUser(createData);
      }
      
      if (onSuccess) {
        onSuccess(savedUser);
      }
      
      onClose();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred while saving the user';
      if (onError) {
        onError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (!loading) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCancel}
      title={user ? 'Edit User' : 'Add New User'}
      size="2xl"
    >
      <UserForm
        user={user}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        loading={loading}
      />
    </Modal>
  );
};

export default UserFormModal;
