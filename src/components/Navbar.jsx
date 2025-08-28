import React from 'react';
import { PowerIcon, CpuChipIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
  const { logout, user } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <nav className="bg-gray-800 border-b border-gray-700 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <CpuChipIcon className="h-8 w-8 text-primary-500" />
          <h1 className="text-2xl font-bold text-white">IoT Dashboard</h1>
        </div>
        
        <div className="flex items-center space-x-4">
          {user && (
            <span className="text-gray-300 hidden sm:inline">
              Welcome, {user.username}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200"
          >
            <PowerIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;