import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { StatsGrid } from '@/components/admin/stats-grid';
import type { AdminDashboardStats } from '@/types/admin';

const mockStats: AdminDashboardStats = {
  jobs_pending: 3,
  jobs_today: 7,
  orders_pending: 5,
  orders_this_week: 10,
  staff_available: 12,
  staff_total: 15,
  leave_requests_pending: 2,
};

describe('StatsGrid', () => {
  it('renders all stat cards', () => {
    render(<StatsGrid stats={mockStats} />);

    expect(screen.getByText('Đơn hàng chờ xử lý')).toBeInTheDocument();
    expect(screen.getByText('Công việc chưa phân công')).toBeInTheDocument();
    expect(screen.getByText('Đơn nghỉ phép chờ duyệt')).toBeInTheDocument();
    expect(screen.getByText('Công việc hôm nay')).toBeInTheDocument();
    expect(screen.getByText('Nhân viên sẵn sàng')).toBeInTheDocument();
    expect(screen.getByText('Đơn tuần này')).toBeInTheDocument();
  });

  it('renders correct stat values', () => {
    render(<StatsGrid stats={mockStats} />);

    expect(screen.getByText('5')).toBeInTheDocument(); // orders_pending
    expect(screen.getByText('3')).toBeInTheDocument(); // jobs_pending
    expect(screen.getByText('2')).toBeInTheDocument(); // leave_requests_pending
    expect(screen.getByText('7')).toBeInTheDocument(); // jobs_today
    expect(screen.getByText('12')).toBeInTheDocument(); // staff_available
    expect(screen.getByText('10')).toBeInTheDocument(); // orders_this_week
  });

  it('highlights pending orders when > 0', () => {
    render(<StatsGrid stats={mockStats} />);
    const ordersCard = screen.getByText('Đơn hàng chờ xử lý').closest('.p-4');
    expect(ordersCard?.closest('.border-orange-300')).toBeTruthy();
  });

  it('highlights unassigned jobs when > 0', () => {
    render(<StatsGrid stats={mockStats} />);
    const unassignedCard = screen.getByText('Công việc chưa phân công').closest('.p-4');
    expect(unassignedCard?.closest('.border-orange-300')).toBeTruthy();
  });

  it('highlights pending leaves when > 0', () => {
    render(<StatsGrid stats={mockStats} />);
    const leavesCard = screen.getByText('Đơn nghỉ phép chờ duyệt').closest('.p-4');
    expect(leavesCard?.closest('.border-orange-300')).toBeTruthy();
  });

  it('does not highlight cards when values are 0', () => {
    const zeroStats: AdminDashboardStats = {
      ...mockStats,
      jobs_pending: 0,
      leave_requests_pending: 0,
      orders_pending: 0,
    };
    render(<StatsGrid stats={zeroStats} />);

    const unassignedCard = screen.getByText('Công việc chưa phân công').closest('.p-4');
    expect(unassignedCard?.closest('.border-orange-300')).toBeFalsy();
  });
});
