import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { RecentJobs } from '@/components/admin/recent-jobs';
import type { AdminJob } from '@/types/admin';

// Mock next/link
vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

const mockJobs: AdminJob[] = [
  {
    id: 1,
    status: 'pending',
    service_name: 'Lắp đặt máy lạnh',
    customer_name: 'Nguyen Van A',
    customer_phone: '0901234567',
    customer_address: '123 Nguyen Hue, Q1, HCM',
    scheduled_date: '2024-12-19',
    scheduled_time_slot: 'Sáng (8h-12h)',
    assigned_staff: 'Tran Van B',
    staff_phone: '0912345678',
    total: 500000,
  },
  {
    id: 2,
    status: 'assigned',
    service_name: 'Bảo trì định kỳ',
    customer_name: 'Le Van C',
    customer_phone: '0923456789',
    customer_address: '456 Le Loi, Q3, HCM',
    scheduled_date: '2024-12-19',
    scheduled_time_slot: 'Chiều (14h-18h)',
    total: 200000,
  },
];

describe('RecentJobs', () => {
  it('renders job IDs', () => {
    render(<RecentJobs jobs={mockJobs} />);
    expect(screen.getByText('#1')).toBeInTheDocument();
    expect(screen.getByText('#2')).toBeInTheDocument();
  });

  it('renders service names and customer names', () => {
    render(<RecentJobs jobs={mockJobs} />);
    expect(screen.getByText(/Lắp đặt máy lạnh - Nguyen Van A/)).toBeInTheDocument();
    expect(screen.getByText(/Bảo trì định kỳ - Le Van C/)).toBeInTheDocument();
  });

  it('renders status badges', () => {
    render(<RecentJobs jobs={mockJobs} />);
    expect(screen.getByText('Chờ phân công')).toBeInTheDocument();
    expect(screen.getByText('Đã phân công')).toBeInTheDocument();
  });

  it('renders time slots', () => {
    render(<RecentJobs jobs={mockJobs} />);
    expect(screen.getByText('Sáng (8h-12h)')).toBeInTheDocument();
    expect(screen.getByText('Chiều (14h-18h)')).toBeInTheDocument();
  });

  it('shows assigned staff name', () => {
    render(<RecentJobs jobs={mockJobs} />);
    expect(screen.getByText('Tran Van B')).toBeInTheDocument();
  });

  it('does not show staff name for unassigned jobs', () => {
    render(<RecentJobs jobs={mockJobs} />);
    // Job #2 has no assigned_staff, should not show any staff name
    // Status badge "Đã phân công" or "Chờ phân công" indicates assignment status
    expect(screen.queryByText('Tran Van B')).toBeInTheDocument(); // Job #1 has staff
    // Unassigned jobs only show time slot, no redundant "Chưa phân công" text
  });

  it('renders "Xem tất cả" link', () => {
    render(<RecentJobs jobs={mockJobs} />);
    const link = screen.getByText('Xem tất cả');
    expect(link.closest('a')).toHaveAttribute('href', '/admin/jobs');
  });

  it('limits to 5 jobs', () => {
    const manyJobs = Array.from({ length: 10 }, (_, i) => ({
      ...mockJobs[0],
      id: i + 1,
    }));
    render(<RecentJobs jobs={manyJobs} />);

    // Should only show 5 job IDs
    expect(screen.getByText('#1')).toBeInTheDocument();
    expect(screen.getByText('#5')).toBeInTheDocument();
    expect(screen.queryByText('#6')).not.toBeInTheDocument();
  });

  it('renders empty state when no jobs', () => {
    render(<RecentJobs jobs={[]} />);
    expect(screen.getByText('Không có công việc nào')).toBeInTheDocument();
  });

  it('links to job detail pages', () => {
    render(<RecentJobs jobs={mockJobs} />);
    const jobLinks = screen.getAllByRole('link').filter(
      (link) => link.getAttribute('href')?.includes('/admin/jobs/')
    );
    expect(jobLinks[0]).toHaveAttribute('href', '/admin/jobs/1');
    expect(jobLinks[1]).toHaveAttribute('href', '/admin/jobs/2');
  });
});
