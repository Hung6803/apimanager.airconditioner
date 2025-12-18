'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { User, UserRole, TokenPair } from '@/types/auth';
import { setTokens, clearTokens, getStoredUser, setStoredUser, getAccessToken } from './storage';
import { authApi } from '../api/auth';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (tokens: TokenPair, role?: UserRole) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Role to redirect path mapping
const ROLE_PATHS: Record<UserRole, string> = {
  customer: '/customer',
  staff: '/staff',
  admin: '/admin',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Initialize auth state from storage
  useEffect(() => {
    const initAuth = async () => {
      const token = getAccessToken();
      const storedUser = getStoredUser<User>();

      if (token && storedUser) {
        // Set user from storage first for faster UI
        setUser(storedUser);

        // Then verify token is still valid
        try {
          const freshUser = await authApi.getMe();
          setUser(freshUser);
          setStoredUser(freshUser);
        } catch {
          // Token invalid, clear auth
          clearTokens();
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = useCallback(async (tokens: TokenPair, role?: UserRole) => {
    setTokens(tokens.access, tokens.refresh);

    try {
      // Fetch user info
      const userData = await authApi.getMe();
      setUser(userData);
      setStoredUser(userData);

      // Redirect based on role
      const redirectRole = role || userData.role;
      router.push(ROLE_PATHS[redirectRole] || '/');
    } catch {
      // Clear tokens on error - no console.error in production
      clearTokens();
      throw new Error('Không thể lấy thông tin người dùng');
    }
  }, [router]);

  const logout = useCallback(() => {
    clearTokens();
    setUser(null);
    router.push('/');
  }, [router]);

  const refreshUser = useCallback(async () => {
    try {
      const userData = await authApi.getMe();
      setUser(userData);
      setStoredUser(userData);
    } catch {
      logout();
    }
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
