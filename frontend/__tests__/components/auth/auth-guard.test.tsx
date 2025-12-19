import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthGuard } from '@/components/auth/auth-guard';
import * as authContext from '@/lib/auth/context';
import type { User } from '@/types/auth';

const mockPush = vi.fn();

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

// Create mock for useAuth
const mockUseAuth = vi.spyOn(authContext, 'useAuth');

describe('AuthGuard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPush.mockClear();
  });

  it('shows loading screen while checking auth', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isLoading: true,
      isAuthenticated: false,
      login: vi.fn(),
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });

    render(
      <AuthGuard allowedRoles={['customer']}>
        <div>Protected Content</div>
      </AuthGuard>
    );

    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('redirects to login when not authenticated', async () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isLoading: false,
      isAuthenticated: false,
      login: vi.fn(),
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });

    render(
      <AuthGuard allowedRoles={['customer']}>
        <div>Protected Content</div>
      </AuthGuard>
    );

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });

  it('redirects to custom path when specified', async () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isLoading: false,
      isAuthenticated: false,
      login: vi.fn(),
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });

    render(
      <AuthGuard allowedRoles={['customer']} redirectTo="/auth/customer">
        <div>Protected Content</div>
      </AuthGuard>
    );

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/auth/customer');
    });
  });

  it('renders children when authenticated with correct role', () => {
    const mockUser: User = {
      id: 1,
      phone: '0901234567',
      name: 'Test User',
      role: 'customer',
    };

    mockUseAuth.mockReturnValue({
      user: mockUser,
      isLoading: false,
      isAuthenticated: true,
      login: vi.fn(),
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });

    render(
      <AuthGuard allowedRoles={['customer']}>
        <div>Protected Content</div>
      </AuthGuard>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('redirects customer to /customer when accessing staff area', async () => {
    const mockUser: User = {
      id: 1,
      phone: '0901234567',
      name: 'Test User',
      role: 'customer',
    };

    mockUseAuth.mockReturnValue({
      user: mockUser,
      isLoading: false,
      isAuthenticated: true,
      login: vi.fn(),
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });

    render(
      <AuthGuard allowedRoles={['staff']}>
        <div>Staff Content</div>
      </AuthGuard>
    );

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/customer');
    });
  });

  it('redirects staff to /staff when accessing admin area', async () => {
    const mockUser: User = {
      id: 1,
      phone: '0901234567',
      name: 'Test User',
      role: 'staff',
    };

    mockUseAuth.mockReturnValue({
      user: mockUser,
      isLoading: false,
      isAuthenticated: true,
      login: vi.fn(),
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });

    render(
      <AuthGuard allowedRoles={['admin']}>
        <div>Admin Content</div>
      </AuthGuard>
    );

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/staff');
    });
  });

  it('allows multiple roles', () => {
    const mockUser: User = {
      id: 1,
      phone: '0901234567',
      name: 'Test Admin',
      role: 'admin',
    };

    mockUseAuth.mockReturnValue({
      user: mockUser,
      isLoading: false,
      isAuthenticated: true,
      login: vi.fn(),
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });

    render(
      <AuthGuard allowedRoles={['staff', 'admin']}>
        <div>Staff or Admin Content</div>
      </AuthGuard>
    );

    expect(screen.getByText('Staff or Admin Content')).toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();
  });
});
