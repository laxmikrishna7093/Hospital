'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/useStore';

const publicRoutes = ['/', '/login', '/register', '/forgot-password'];

const isPublicPath = (path) => {
  return publicRoutes.some(route => path === route || path.startsWith(route + '/'));
};

export default function AuthProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isHydrated, hydrate } = useAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      if (!isHydrated) return;

      if (isAuthenticated) {
        const isValid = await hydrate();
        if (!isValid && !isPublicPath(pathname)) {
          router.push('/login');
        }
      }

      setIsChecking(false);
    };

    checkAuth();
  }, [isHydrated]); // ✅ NO pathname here — runs only once after hydration

  // ✅ Once isChecking is false, never block again on navigation
  if (isChecking || !isHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return children;
}
