// Auth API functions

import { apiClient } from './client';
import type { AuthResponse, MessageResponse, User, LoginCredentials, OTPRequest, OTPVerify } from '@/types/auth';

export const authApi = {
  // Send OTP to phone number
  sendOtp: async (data: OTPRequest): Promise<MessageResponse> => {
    const response = await apiClient.post<MessageResponse>('/auth/otp/send', data);
    return response.data;
  },

  // Verify OTP and get tokens
  verifyOtp: async (data: OTPVerify): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/otp/verify', data);
    return response.data;
  },

  // Login with username/password (staff/admin)
  login: async (data: LoginCredentials): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  // Refresh access token
  refresh: async (refreshToken: string): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/refresh', {
      refresh_token: refreshToken,
    });
    return response.data;
  },

  // Get current user info
  getMe: async (): Promise<User> => {
    const response = await apiClient.get<User>('/auth/me');
    return response.data;
  },
};
