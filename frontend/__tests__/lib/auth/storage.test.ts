import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getAccessToken,
  getRefreshToken,
  setTokens,
  clearTokens,
  getStoredUser,
  setStoredUser,
} from '@/lib/auth/storage';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('Token Storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('getAccessToken', () => {
    it('should return null when no access token is set', () => {
      const token = getAccessToken();
      expect(token).toBeNull();
    });

    it('should return access token when set', () => {
      localStorage.setItem('access_token', 'test-access-token');
      const token = getAccessToken();
      expect(token).toBe('test-access-token');
    });
  });

  describe('getRefreshToken', () => {
    it('should return null when no refresh token is set', () => {
      const token = getRefreshToken();
      expect(token).toBeNull();
    });

    it('should return refresh token when set', () => {
      localStorage.setItem('refresh_token', 'test-refresh-token');
      const token = getRefreshToken();
      expect(token).toBe('test-refresh-token');
    });
  });

  describe('setTokens', () => {
    it('should set both access and refresh tokens', () => {
      setTokens('access-123', 'refresh-456');
      expect(getAccessToken()).toBe('access-123');
      expect(getRefreshToken()).toBe('refresh-456');
    });

    it('should overwrite existing tokens', () => {
      setTokens('access-1', 'refresh-1');
      setTokens('access-2', 'refresh-2');
      expect(getAccessToken()).toBe('access-2');
      expect(getRefreshToken()).toBe('refresh-2');
    });
  });

  describe('clearTokens', () => {
    it('should remove both tokens and user data', () => {
      setTokens('access-123', 'refresh-456');
      setStoredUser({ id: 1, name: 'Test User' });

      clearTokens();

      expect(getAccessToken()).toBeNull();
      expect(getRefreshToken()).toBeNull();
      expect(getStoredUser()).toBeNull();
    });
  });

  describe('User Storage', () => {
    describe('getStoredUser', () => {
      it('should return null when no user is stored', () => {
        const user = getStoredUser();
        expect(user).toBeNull();
      });

      it('should return parsed user object', () => {
        const testUser = { id: 1, name: 'John', role: 'customer' };
        setStoredUser(testUser);
        const user = getStoredUser();
        expect(user).toEqual(testUser);
      });

      it('should handle invalid JSON gracefully', () => {
        localStorage.setItem('user', 'invalid-json{');
        const user = getStoredUser();
        expect(user).toBeNull();
      });
    });

    describe('setStoredUser', () => {
      it('should store user object as JSON', () => {
        const testUser = { id: 1, name: 'Jane', role: 'admin' };
        setStoredUser(testUser);
        const stored = localStorage.getItem('user');
        expect(stored).toBe(JSON.stringify(testUser));
      });

      it('should overwrite existing user', () => {
        setStoredUser({ id: 1, name: 'User 1' });
        setStoredUser({ id: 2, name: 'User 2' });
        const user = getStoredUser();
        expect(user).toEqual({ id: 2, name: 'User 2' });
      });
    });
  });
});
