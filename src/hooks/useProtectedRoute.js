// src/hooks/useProtectedRoute.js
'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/useStore';

// Role to redirect path mapping
const roleRedirectMap = {
  'SUPER_ADMIN': '/super-admin/dashboard',
  'HOSPITAL_ADMIN': '/hospital/dashboard',
  'DOCTOR': '/doctor/dashboard',
  'USER': '/user/home',
};

export function useProtectedRoute(allowedRoles = []) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, role, isHydrated } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    // Wait for store to hydrate
    if (!isHydrated) {
      return;
    }

    // Not authenticated - redirect to login
    if (!isAuthenticated) {
      const loginUrl = `/login?redirect=${encodeURIComponent(pathname)}`;
      router.push(loginUrl);
      setIsLoading(false);
      setIsAuthorized(false);
      return;
    }

    // Check if user has required role
    if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
      // Redirect to their appropriate dashboard
      const redirectUrl = roleRedirectMap[role] || '/user/home';
      router.push(redirectUrl);
      setIsLoading(false);
      setIsAuthorized(false);
      return;
    }

    // User is authorized
    setIsAuthorized(true);
    setIsLoading(false);
  }, [isAuthenticated, role, isHydrated, allowedRoles, pathname, router]);

  return {
    isAuthenticated,
    role,
    isLoading: isLoading || !isHydrated,
    isAuthorized,
  };
}