'use client';

import { AuthGuard } from '@/components/auth/auth-guard';
import { Header } from '@/components/shared/header';
import { Sidebar, NavItem } from '@/components/shared/sidebar';
import { Briefcase, Calendar, Clock, DollarSign, User } from 'lucide-react';

const staffNavItems: NavItem[] = [
  { title: 'Công việc', href: '/staff', icon: Briefcase },
  { title: 'Lịch làm việc', href: '/staff/schedule', icon: Calendar },
  { title: 'Nghỉ phép', href: '/staff/leave', icon: Clock },
  { title: 'Lương', href: '/staff/salary', icon: DollarSign },
  { title: 'Hồ sơ', href: '/staff/profile', icon: User },
];

export default function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={['staff']} redirectTo="/login">
      <div className="min-h-screen bg-gray-50">
        <Header title="Nhân viên kỹ thuật" />
        <div className="flex">
          <Sidebar items={staffNavItems} title="Menu" />
          <main className="flex-1 p-6">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
