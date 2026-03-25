// src/components/common/LogoutButton.jsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { IoLogOut } from 'react-icons/io5';
import { useAuthStore } from '@/store/useStore';
import toast from 'react-hot-toast';

export default function LogoutButton({ 
  showText = true, 
  className = '',
  variant = 'default' // 'default' | 'danger' | 'sidebar'
}) {
  const router = useRouter();
  const { logout } = useAuthStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    
    try {
      await logout();
      toast.success('Logged out successfully');
      router.push('/login');
      router.refresh();
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to logout');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const baseStyles = "flex items-center gap-2 transition-all duration-200 disabled:opacity-50";
  
  const variantStyles = {
    default: "px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg",
    danger: "px-4 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg",
    sidebar: "w-full px-4 py-3 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg",
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isLoggingOut}
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
    >
      {isLoggingOut ? (
        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : (
        <IoLogOut className="w-5 h-5" />
      )}
      {showText && <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>}
    </button>
  );
}