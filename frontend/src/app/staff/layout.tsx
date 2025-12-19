'use client';

import { AuthGuard } from '@/components/auth/auth-guard';
import { Header } from '@/components/shared/header';
import { Sidebar, NavItem } from '@/components/shared/sidebar';
import { StaffMobileNav } from '@/components/staff/mobile-nav';
import { Briefcase, Calendar, Clock, DollarSign, ArrowRightLeft } from 'lucide-react';

const staffNavItems: NavItem[] = [
  { title: 'Công việc', href: '/staff', icon: Briefcase },
  { title: 'Lịch làm việc', href: '/staff/jobs', icon: Calendar },
  { title: 'Đổi ca', href: '/staff/swaps', icon: ArrowRightLeft },
  { title: 'Nghỉ phép', href: '/staff/leave', icon: Clock },
  { title: 'Lương', href: '/staff/salary', icon: DollarSign },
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
          <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6">
            {children}
          </main>
        </div>
        <StaffMobileNav />
      </div>
    </AuthGuard>
  );
}
