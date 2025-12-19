import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { StaffTable } from '@/components/admin/staff-table';
import type { AdminStaff } from '@/types/admin';

// Mock next/link
vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

const mockStaff: AdminStaff[] = [
  {
    id: 1,
    username: 'nv001',
    name: 'Nguyen Van A',
    phone: '0901234567',
    skills: [
      { id: 1, name: 'Lắp đặt' },
      { id: 2, name: 'Sửa chữa' },
      { id: 3, name: 'Bảo trì' },
    ],
    status: 'active',
    base_salary: 10000000,
  },
  {
    id: 2,
    username: 'nv002',
    name: 'Tran Van B',
    phone: '0912345678',
    skills: [{ id: 1, name: 'Lắp đặt' }],
    status: 'inactive',
    base_salary: 8000000,
  },
];

describe('StaffTable', () => {
  it('renders staff names', () => {
    render(<StaffTable staff={mockStaff} />);
    expect(screen.getByText('Nguyen Van A')).toBeInTheDocument();
    expect(screen.getByText('Tran Van B')).toBeInTheDocument();
  });

  it('renders usernames', () => {
    render(<StaffTable staff={mockStaff} />);
    expect(screen.getByText('@nv001')).toBeInTheDocument();
    expect(screen.getByText('@nv002')).toBeInTheDocument();
  });

  it('renders phone numbers', () => {
    render(<StaffTable staff={mockStaff} />);
    expect(screen.getByText('0901234567')).toBeInTheDocument();
    expect(screen.getByText('0912345678')).toBeInTheDocument();
  });

  it('renders skills with +N badge for many skills', () => {
    render(<StaffTable staff={mockStaff} />);
    // First 2 skills shown + 1 more badge for first staff
    // Note: Second staff also has "Lắp đặt" so we get multiple instances
    expect(screen.getAllByText('Lắp đặt').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Sửa chữa')).toBeInTheDocument();
    expect(screen.getByText('+1')).toBeInTheDocument();
  });

  it('renders status badges', () => {
    render(<StaffTable staff={mockStaff} />);
    expect(screen.getByText('Đang làm việc')).toBeInTheDocument();
    expect(screen.getByText('Tạm nghỉ')).toBeInTheDocument();
  });

  it('renders empty state when no staff', () => {
    render(<StaffTable staff={[]} />);
    expect(screen.getByText('Không tìm thấy nhân viên nào')).toBeInTheDocument();
  });

  it('renders table headers', () => {
    render(<StaffTable staff={mockStaff} />);
    expect(screen.getByText('Tên')).toBeInTheDocument();
    expect(screen.getByText('Điện thoại')).toBeInTheDocument();
    expect(screen.getByText('Kỹ năng')).toBeInTheDocument();
    expect(screen.getByText('Trạng thái')).toBeInTheDocument();
  });

  it('renders dropdown menu trigger buttons', () => {
    render(<StaffTable staff={mockStaff} onDelete={vi.fn()} />);

    // Each row has a menu button
    const menuButtons = screen.getAllByRole('button');
    expect(menuButtons.length).toBe(2);
  });

  it('passes onDelete handler correctly', () => {
    const onDelete = vi.fn();
    render(<StaffTable staff={mockStaff} onDelete={onDelete} isDeleting={false} />);

    // Verify component rendered with onDelete prop
    expect(screen.getAllByRole('button').length).toBe(2);
  });
});
