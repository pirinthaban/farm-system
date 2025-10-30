import React from 'react';
import { Avatar } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/common/PageHeader';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader title="Profile" />
      
      <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center space-x-4 mb-6">
          <Avatar 
            className="w-20 h-20 bg-primary text-2xl font-bold"
          >
            {user?.name ? user.name[0].toUpperCase() : 'U'}
          </Avatar>
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">{user?.name}</h2>
            <p className="text-gray-600">{user?.email}</p>
          </div>
        </div>
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Role</p>
            <p className="text-lg font-medium text-gray-900">{user?.role}</p>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Member Since</p>
            <p className="text-lg font-medium text-gray-900">
              {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;