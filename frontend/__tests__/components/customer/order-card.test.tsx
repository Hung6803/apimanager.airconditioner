import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { OrderCard } from '@/components/customer/order-card';
import type { Order } from '@/types/customer';

// Mock next/link
vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

const mockOrder: Order = {
  id: 123,
  status: 'pending',
  items: [
    { id: 1, type: 'service', item_id: 1, item_name: 'Lắp đặt máy lạnh', quantity: 1, unit_price: 500000, total: 500000 },
    { id: 2, type: 'product', item_id: 2, item_name: 'Máy lạnh Daikin', quantity: 1, unit_price: 8000000, total: 8000000 },
  ],
  subtotal: 8500000,
  discount: 0,
  total: 8500000,
  address: '123 Nguyen Hue, Q1, HCM',
  preferred_date: '2024-12-20',
  preferred_time: 'morning',
  created_at: '2024-12-18T10:00:00Z',
  updated_at: '2024-12-18T10:00:00Z',
};

describe('OrderCard', () => {
  it('renders order ID', () => {
    render(<OrderCard order={mockOrder} />);
    expect(screen.getByText('#123')).toBeInTheDocument();
  });

  it('renders order status badge', () => {
    render(<OrderCard order={mockOrder} />);
    expect(screen.getByText('Chờ xử lý')).toBeInTheDocument();
  });

  it('renders item count correctly', () => {
    render(<OrderCard order={mockOrder} />);
    expect(screen.getByText('2 sản phẩm/dịch vụ')).toBeInTheDocument();
  });

  it('renders formatted total price', () => {
    render(<OrderCard order={mockOrder} />);
    expect(screen.getByText('8.500.000 ₫')).toBeInTheDocument();
  });

  it('links to order detail page', () => {
    render(<OrderCard order={mockOrder} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/customer/orders/123');
  });

  it('renders completed status correctly', () => {
    const completedOrder = { ...mockOrder, status: 'completed' as const };
    render(<OrderCard order={completedOrder} />);
    expect(screen.getByText('Hoàn thành')).toBeInTheDocument();
  });

  it('handles order with single item', () => {
    const singleItemOrder = {
      ...mockOrder,
      items: [mockOrder.items[0]],
    };
    render(<OrderCard order={singleItemOrder} />);
    expect(screen.getByText('1 sản phẩm/dịch vụ')).toBeInTheDocument();
  });
});
