import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { JobCard } from '@/components/staff/job-card';
import type { StaffJob } from '@/types/staff';

// Mock next/link
vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

const mockJob: StaffJob = {
  id: 456,
  order_id: 123,
  status: 'assigned',
  service_name: 'Lắp đặt máy lạnh',
  customer_name: 'Nguyen Van A',
  customer_phone: '0901234567',
  address: '123 Nguyen Hue, Quan 1, TP. Ho Chi Minh',
  scheduled_date: '2024-12-19',
  scheduled_time_slot: 'Sáng (8h-12h)',
  created_at: '2024-12-18T10:00:00Z',
};

describe('JobCard', () => {
  it('renders job ID', () => {
    render(<JobCard job={mockJob} />);
    expect(screen.getByText('#456')).toBeInTheDocument();
  });

  it('renders job status badge', () => {
    render(<JobCard job={mockJob} />);
    expect(screen.getByText('Chờ nhận')).toBeInTheDocument();
  });

  it('renders service name', () => {
    render(<JobCard job={mockJob} />);
    expect(screen.getByText('Lắp đặt máy lạnh')).toBeInTheDocument();
  });

  it('renders customer name', () => {
    render(<JobCard job={mockJob} />);
    expect(screen.getByText('Nguyen Van A')).toBeInTheDocument();
  });

  it('renders address', () => {
    render(<JobCard job={mockJob} />);
    expect(screen.getByText('123 Nguyen Hue, Quan 1, TP. Ho Chi Minh')).toBeInTheDocument();
  });

  it('renders scheduled time slot', () => {
    render(<JobCard job={mockJob} />);
    expect(screen.getByText(/Sáng \(8h-12h\)/)).toBeInTheDocument();
  });

  it('links to job detail page', () => {
    render(<JobCard job={mockJob} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/staff/jobs/456');
  });

  it('applies active variant styling', () => {
    render(<JobCard job={mockJob} variant="active" />);
    const card = screen.getByRole('link').querySelector('.border-primary');
    expect(card).toBeInTheDocument();
  });

  it('renders in_progress status correctly', () => {
    const inProgressJob = { ...mockJob, status: 'in_progress' as const };
    render(<JobCard job={inProgressJob} />);
    expect(screen.getByText('Đang làm')).toBeInTheDocument();
  });

  it('renders completed status correctly', () => {
    const completedJob = { ...mockJob, status: 'completed' as const };
    render(<JobCard job={completedJob} />);
    expect(screen.getByText('Hoàn thành')).toBeInTheDocument();
  });
});
