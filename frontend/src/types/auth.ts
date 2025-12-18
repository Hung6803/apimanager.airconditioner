// Auth types for AC Management System

export type UserRole = 'customer' | 'staff' | 'admin';

export interface User {
  id: string;
  phone?: string;
  username?: string;
  role: UserRole;
  is_phone_verified?: boolean;
}

export interface TokenPair {
  access: string;
  refresh: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface OTPRequest {
  phone: string;
}

export interface OTPVerify {
  phone: string;
  code: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
}

export interface MessageResponse {
  message: string;
  request_id?: string;
}

export interface ErrorResponse {
  error: string;
  detail?: string;
}
