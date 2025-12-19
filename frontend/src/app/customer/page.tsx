'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useAuth } from '@/lib/auth/context';
import { customerApi, customerKeys } from '@/lib/api/customer';
import { OrderCard } from '@/components/customer/order-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ShoppingCart, ClipboardList, Shield, User, ArrowRight } from 'lucide-react';

export default function CustomerDashboard() {
  const { user } = useAuth();

  const { data: orders, isLoading } = useQuery({
    queryKey: customerKeys.recentOrders(),
    queryFn: () => customerApi.getOrders({ limit: 3 }),
  });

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

      {/* Recent Orders */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Đơn hàng gần đây</h2>
          <Link href="/customer/orders">
            <Button variant="ghost" size="sm">
              Xem tất cả
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-20" />
                </div>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : orders && orders.length > 0 ? (
          <div className="space-y-3">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-8 text-center">
              <ClipboardList className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                Bạn chưa có đơn hàng nào
              </p>
              <Link href="/customer/services">
                <Button>Đặt dịch vụ ngay</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
