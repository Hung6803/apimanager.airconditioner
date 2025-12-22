'use client';

import { Card, CardContent } from '@/components/ui/card';
import { cn, formatCurrency } from '@/lib/utils';
import type { AdminDashboardStats } from '@/types/admin';
import { ShoppingCart, AlertTriangle, FileText, DollarSign, Users, CheckCircle } from 'lucide-react';

interface StatsGridProps {
  stats: AdminDashboardStats;
}

export function StatsGrid({ stats }: StatsGridProps) {
  const statItems = [
    {
      label: 'Đơn hàng chờ xử lý',
      value: stats.orders_pending,
      icon: <ShoppingCart className="h-5 w-5" />,
      alert: stats.orders_pending > 0,
    },
    {
      label: 'Công việc chưa phân công',
      value: stats.jobs_pending,
      icon: <AlertTriangle className="h-5 w-5" />,
      alert: stats.jobs_pending > 0,
    },
    {
      label: 'Đơn nghỉ phép chờ duyệt',
      value: stats.leave_requests_pending,
      icon: <FileText className="h-5 w-5" />,
      alert: stats.leave_requests_pending > 0,
    },
    {
      label: 'Công việc hôm nay',
      value: stats.jobs_today,
      icon: <CheckCircle className="h-5 w-5" />,
      alert: false,
    },
    {
      label: 'Nhân viên sẵn sàng',
      value: stats.staff_available,
      icon: <Users className="h-5 w-5" />,
      alert: false,
    },
    {
      label: 'Đơn tuần này',
      value: stats.orders_this_week,
      icon: <DollarSign className="h-5 w-5" />,
      alert: false,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {statItems.map((stat) => (
        <Card
          key={stat.label}
          className={cn(stat.alert && 'border-orange-300 bg-orange-50')}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={cn('text-muted-foreground', stat.alert && 'text-orange-600')}>
                {stat.icon}
              </div>
              <div>
                <p
                  className={cn(
                    'text-xl font-bold',
                    stat.alert && 'text-orange-600'
                  )}
                >
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
