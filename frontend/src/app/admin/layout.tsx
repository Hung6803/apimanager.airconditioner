'use client';

import { AuthGuard } from '@/components/auth/auth-guard';
import { Header } from '@/components/shared/header';
import { Sidebar, NavItem } from '@/components/shared/sidebar';
import { LayoutDashboard, Users, Calendar, ClipboardList, DollarSign, Briefcase, Wrench, Award, ShoppingBag } from 'lucide-react';

const adminNavItems: NavItem[] = [
  { title: 'Tổng quan', href: '/admin', icon: LayoutDashboard },
  { title: 'Dịch vụ', href: '/admin/services', icon: Wrench },
  { title: 'Kỹ năng', href: '/admin/skills', icon: Award },
  { title: 'Nhân viên', href: '/admin/staff', icon: Users },
  { title: 'Lịch trình', href: '/admin/scheduling', icon: Calendar },
  { title: 'Đơn hàng', href: '/admin/orders', icon: ShoppingBag },
  { title: 'Công việc', href: '/admin/jobs', icon: Briefcase },
  { title: 'Nghỉ phép', href: '/admin/leave', icon: ClipboardList },
  { title: 'Tài chính', href: '/admin/finance', icon: DollarSign },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={['admin']} redirectTo="/login">
      <div className="min-h-screen bg-gray-50">
        <Header title="Quản trị viên" />
        <div className="flex">
          <Sidebar items={adminNavItems} title="Quản lý" />
          <main className="flex-1 p-6">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
