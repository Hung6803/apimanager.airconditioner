'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/context';
import type { UserRole } from '@/types/auth';
import { LoadingScreen } from '../shared/loading';

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  redirectTo?: string;
}

export function AuthGuard({
  children,
  allowedRoles,
  redirectTo = '/login'
}: AuthGuardProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    // Not authenticated - redirect to login
    if (!isAuthenticated || !user) {
      router.push(redirectTo);
      return;
    }

    // Authenticated but wrong role - redirect to their portal
    if (!allowedRoles.includes(user.role)) {
      const roleRedirects: Record<UserRole, string> = {
        customer: '/customer',
        staff: '/staff',
        admin: '/admin',
      };
      router.push(roleRedirects[user.role] || '/');
    }
  }, [user, isLoading, isAuthenticated, allowedRoles, router, redirectTo]);

  // Show loading while checking auth
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Don't render children if not authorized
  if (!isAuthenticated || !user || !allowedRoles.includes(user.role)) {
    return <LoadingScreen />;
  }

  return <>{children}</>;
}
