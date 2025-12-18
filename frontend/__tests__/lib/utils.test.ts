import { describe, it, expect } from 'vitest';
import { cn } from '@/lib/utils';

describe('cn utility function', () => {
  it('should merge classes correctly', () => {
    const result = cn('px-2', 'py-1');
    expect(result).toBe('px-2 py-1');
  });

  it('should handle conflicting Tailwind classes', () => {
    const result = cn('px-2 px-4');
    expect(result).toContain('px-4');
    expect(result).not.toContain('px-2');
  });

  it('should merge shadcn/ui style classes', () => {
    const result = cn(
      'inline-flex items-center justify-center rounded-md text-sm font-medium',
      'disabled:pointer-events-none disabled:opacity-50'
    );
    expect(result).toContain('inline-flex');
    expect(result).toContain('disabled:opacity-50');
  });

  it('should handle conditional classes', () => {
    const isActive = true;
    const result = cn(
      'base-class',
      isActive && 'active-class'
    );
    expect(result).toContain('base-class');
    expect(result).toContain('active-class');
  });

  it('should ignore falsy values', () => {
    const result = cn(
      'base-class',
      false && 'hidden-class',
      undefined && 'undefined-class'
    );
    expect(result).toBe('base-class');
  });

  it('should handle empty input', () => {
    const result = cn();
    expect(result).toBe('');
  });
});
