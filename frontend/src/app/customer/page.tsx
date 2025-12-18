'use client';

import { useAuth } from '@/lib/auth/context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShoppingCart, ClipboardList, Shield, User } from 'lucide-react';
import Link from 'next/link';

export default function CustomerDashboard() {
  const { user } = useAuth();

  const quickActions = [
    {
      title: 'Đặt dịch vụ',
      description: 'Đặt lịch sửa chữa, bảo trì điều hòa',
      icon: ShoppingCart,
      href: '/customer/services',
      color: 'bg-blue-500',
    },
    {
      title: 'Đơn hàng',
      description: 'Xem lịch sử và trạng thái đơn hàng',
      icon: ClipboardList,
      href: '/customer/orders',
      color: 'bg-green-500',
    },
    {
      title: 'Bảo hành',
      description: 'Quản lý thông tin bảo hành',
      icon: Shield,
      href: '/customer/warranties',
      color: 'bg-purple-500',
    },
    {
      title: 'Hồ sơ',
      description: 'Cập nhật thông tin cá nhân',
      icon: User,
      href: '/customer/profile',
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <Card>
        <CardHeader>
          <CardTitle>Xin chào!</CardTitle>
          <CardDescription>
            {user?.phone ? `Số điện thoại: ${user.phone}` : 'Chào mừng bạn đến với dịch vụ điều hòa'}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        {quickActions.map((action) => (
          <Link key={action.href} href={action.href}>
            <Card className="cursor-pointer transition-shadow hover:shadow-md">
              <CardContent className="flex items-center gap-4 p-6">
                <div className={`rounded-lg p-3 ${action.color}`}>
                  <action.icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold">{action.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {action.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
