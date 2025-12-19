import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ErrorBoundary, withErrorBoundary } from '@/components/shared/error-boundary';

// Component that throws an error
function ThrowError({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Test error message');
  }
  return <div>Working Component</div>;
}

// Suppress console.error for cleaner test output
const originalError = console.error;
beforeEach(() => {
  console.error = vi.fn();
});

afterEach(() => {
  console.error = originalError;
});

describe('ErrorBoundary', () => {
  it('renders children when no error', () => {
    render(
      <ErrorBoundary>
        <div>Test Content</div>
      </ErrorBoundary>
    );

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('renders error UI when child throws', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Đã xảy ra lỗi')).toBeInTheDocument();
    expect(screen.getByText('Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại.')).toBeInTheDocument();
  });

  it('renders custom fallback when provided', () => {
    render(
      <ErrorBoundary fallback={<div>Custom Error UI</div>}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Custom Error UI')).toBeInTheDocument();
    expect(screen.queryByText('Đã xảy ra lỗi')).not.toBeInTheDocument();
  });

  it('shows retry button', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByRole('button', { name: /Thử lại/i })).toBeInTheDocument();
  });

  it('has retry button that can be clicked', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Đã xảy ra lỗi')).toBeInTheDocument();

    // Verify retry button exists and can be clicked
    const retryButton = screen.getByRole('button', { name: /Thử lại/i });
    expect(retryButton).toBeInTheDocument();

    // Click triggers the handler (though in this case it will re-throw)
    fireEvent.click(retryButton);
  });

  it('calls console.error when error occurs', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(console.error).toHaveBeenCalled();
  });
});

describe('withErrorBoundary HOC', () => {
  it('wraps component with error boundary', () => {
    function TestComponent() {
      return <div>Wrapped Content</div>;
    }

    const WrappedComponent = withErrorBoundary(TestComponent);
    render(<WrappedComponent />);

    expect(screen.getByText('Wrapped Content')).toBeInTheDocument();
  });

  it('catches errors in wrapped component', () => {
    function ThrowingComponent() {
      throw new Error('Wrapped component error');
    }

    const WrappedComponent = withErrorBoundary(ThrowingComponent);
    render(<WrappedComponent />);

    expect(screen.getByText('Đã xảy ra lỗi')).toBeInTheDocument();
  });

  it('uses custom fallback in HOC', () => {
    function ThrowingComponent() {
      throw new Error('HOC error');
    }

    const WrappedComponent = withErrorBoundary(
      ThrowingComponent,
      <div>HOC Custom Fallback</div>
    );
    render(<WrappedComponent />);

    expect(screen.getByText('HOC Custom Fallback')).toBeInTheDocument();
  });
});
