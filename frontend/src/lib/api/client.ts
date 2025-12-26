// API client with token refresh interceptor

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { getAccessToken, getRefreshToken, setTokens, clearTokens } from '../auth/storage';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

// Endpoints that don't need token refresh on 401
const AUTH_ENDPOINTS = ['/auth/refresh', '/auth/login', '/auth/otp/send', '/auth/otp/verify'];

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

// Request interceptor - add auth token
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle 401, refresh token
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const requestUrl = originalRequest?.url || '';

    // Skip token refresh for auth endpoints to avoid infinite loops
    const isAuthEndpoint = AUTH_ENDPOINTS.some(endpoint => requestUrl.includes(endpoint));

    // If 401 and not a retry and not an auth endpoint, attempt token refresh
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;

      try {
        const refreshToken = getRefreshToken();
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        // Use fresh axios instance for refresh to avoid interceptor loop
        const { data } = await axios.post(`${API_BASE}/auth/refresh`, {
          refresh_token: refreshToken,
        });

        setTokens(data.access, data.refresh);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${data.access}`;
        }

        return apiClient(originalRequest);
      } catch {
        clearTokens();
        // Only redirect on client side
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

// Normalize various error payload formats (string, array, object) into a readable message
function normalizeApiError(value: unknown): string | undefined {
  if (!value) return undefined;

  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value)) {
    const messages = value
      .map((item) => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object' && 'msg' in item && typeof item.msg === 'string') {
          return item.msg;
        }
        return undefined;
      })
      .filter(Boolean) as string[];

    if (messages.length > 0) {
      return messages.join(', ');
    }

    return JSON.stringify(value);
  }

  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if (typeof record.msg === 'string') return record.msg;
    if (typeof record.detail === 'string') return record.detail;
    return JSON.stringify(value);
  }

  return String(value);
}

// Helper to extract error message from API response
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | undefined;
    const normalized =
      normalizeApiError(data?.error) ??
      normalizeApiError(data?.detail) ??
      normalizeApiError(data?.message);

    if (normalized) {
      return normalized;
    }
  }

  if (error instanceof Error) return error.message;
  return 'Đã xảy ra lỗi không xác định';
}
