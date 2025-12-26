import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, beforeEach, vi, expect } from 'vitest';
import type { ReactNode } from 'react';
import CustomerLoginPage from '@/app/(auth)/customer-login/page';

// Mock auth API calls
const mockSendOtp = vi.fn().mockResolvedValue({ message: 'OTP sent', request_id: 'mock' });
const mockVerifyOtp = vi.fn().mockResolvedValue({ access: 'access-token', refresh: 'refresh-token' });

vi.mock('@/lib/api/auth', () => ({
  authApi: {
    sendOtp: (...args: unknown[]) => mockSendOtp(...args),
    verifyOtp: (...args: unknown[]) => mockVerifyOtp(...args),
    login: vi.fn(),
    refresh: vi.fn(),
    getMe: vi.fn(),
  },
}));

// Mock toast notifications
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock auth context
const mockLogin = vi.fn();

vi.mock('@/lib/auth/context', () => ({
  useAuth: () => ({
    user: null,
    isLoading: false,
    isAuthenticated: false,
    login: mockLogin,
    logout: vi.fn(),
    refreshUser: vi.fn(),
  }),
}));

// Mock next/link for testing environment
vi.mock('next/link', () => ({
  default: ({ children, ...props }: { children: ReactNode; href: string; className?: string }) => (
    <a {...props}>{children}</a>
  ),
}));

describe('CustomerLoginPage OTP input', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderWithProviders = () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    return render(
      <QueryClientProvider client={queryClient}>
        <CustomerLoginPage />
      </QueryClientProvider>
    );
  };

  it('allows entering OTP digits after requesting code', async () => {
    renderWithProviders();

    const phoneInput = screen.getByPlaceholderText('0901234567');
    fireEvent.change(phoneInput, { target: { value: '0963835703' } });

    fireEvent.click(screen.getByRole('button', { name: 'Gửi mã OTP' }));

    await waitFor(() => expect(mockSendOtp).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByText('Xác thực OTP')).toBeInTheDocument());

    const otpInput = screen.getByPlaceholderText('123456') as HTMLInputElement;
    fireEvent.change(otpInput, { target: { value: '654321' } });
    await waitFor(() => expect(otpInput.value).toBe('654321'));
  });
});
