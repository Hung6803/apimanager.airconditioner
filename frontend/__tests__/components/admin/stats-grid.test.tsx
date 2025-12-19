import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { StatsGrid } from '@/components/admin/stats-grid';
import type { AdminDashboardStats } from '@/types/admin';

const mockStats: AdminDashboardStats = {
  today_orders: 10,
  unassigned_jobs: 3,
  pending_leaves: 2,
  monthly_revenue: 50000000,
  staff_count: 15,
  completed_jobs_today: 7,
};

describe('StatsGrid', () => {
  it('renders all stat cards', () => {
    render(<StatsGrid stats={mockStats} />);

    expect(screen.getByText('Đơn hàng hôm nay')).toBeInTheDocument();
    expect(screen.getByText('Chưa phân công')).toBeInTheDocument();
    expect(screen.getByText('Đơn nghỉ phép chờ duyệt')).toBeInTheDocument();
    expect(screen.getByText('Doanh thu tháng')).toBeInTheDocument();
    expect(screen.getByText('Tổng nhân viên')).toBeInTheDocument();
    expect(screen.getByText('Hoàn thành hôm nay')).toBeInTheDocument();
  });

  it('renders correct stat values', () => {
    render(<StatsGrid stats={mockStats} />);

    expect(screen.getByText('10')).toBeInTheDocument(); // today_orders
    expect(screen.getByText('3')).toBeInTheDocument(); // unassigned_jobs
    expect(screen.getByText('2')).toBeInTheDocument(); // pending_leaves
    expect(screen.getByText('15')).toBeInTheDocument(); // staff_count
    expect(screen.getByText('7')).toBeInTheDocument(); // completed_jobs_today
  });

  it('renders formatted currency for monthly revenue', () => {
    render(<StatsGrid stats={mockStats} />);
    expect(screen.getByText('50.000.000 ₫')).toBeInTheDocument();
  });

  it('highlights unassigned jobs when > 0', () => {
    render(<StatsGrid stats={mockStats} />);
    const unassignedCard = screen.getByText('Chưa phân công').closest('.p-4');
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
      unassigned_jobs: 0,
      pending_leaves: 0,
    };
    render(<StatsGrid stats={zeroStats} />);

    const unassignedCard = screen.getByText('Chưa phân công').closest('.p-4');
    expect(unassignedCard?.closest('.border-orange-300')).toBeFalsy();
  });

  it('handles zero revenue correctly', () => {
    const zeroRevenue = { ...mockStats, monthly_revenue: 0 };
    render(<StatsGrid stats={zeroRevenue} />);
    expect(screen.getByText('0 ₫')).toBeInTheDocument();
  });

  it('handles large numbers correctly', () => {
    const largeStats = { ...mockStats, monthly_revenue: 1500000000 };
    render(<StatsGrid stats={largeStats} />);
    expect(screen.getByText('1.500.000.000 ₫')).toBeInTheDocument();
  });
});
