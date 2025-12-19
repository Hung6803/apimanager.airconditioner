import { describe, it, expect } from 'vitest';
import { getErrorMessage } from '@/lib/api/client';

const DEFAULT_ERROR_MESSAGE = 'Đã xảy ra lỗi không xác định';

describe('getErrorMessage', () => {
  it('should handle Error instances', () => {
    const error = new Error('Regular error message');
    const message = getErrorMessage(error);
    expect(message).toBe('Regular error message');
  });

  it('should return default message for unknown errors', () => {
    const error = 'Unknown error type';
    const message = getErrorMessage(error);
    expect(message).toBe(DEFAULT_ERROR_MESSAGE);
  });

  it('should return default message for null/undefined', () => {
    const message1 = getErrorMessage(null);
    const message2 = getErrorMessage(undefined);
    expect(message1).toBe(DEFAULT_ERROR_MESSAGE);
    expect(message2).toBe(DEFAULT_ERROR_MESSAGE);
  });

  it('should handle empty error object', () => {
    const error = {};
    const message = getErrorMessage(error);
    expect(message).toBe(DEFAULT_ERROR_MESSAGE);
  });
});
