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
      label: 'Đơn hàng hôm nay',
      value: stats.today_orders,
      icon: <ShoppingCart className="h-5 w-5" />,
      alert: false,
    },
    {
      label: 'Chưa phân công',
      value: stats.unassigned_jobs,
      icon: <AlertTriangle className="h-5 w-5" />,
      alert: stats.unassigned_jobs > 0,
    },
    {
      label: 'Đơn nghỉ phép chờ duyệt',
      value: stats.pending_leaves,
      icon: <FileText className="h-5 w-5" />,
      alert: stats.pending_leaves > 0,
    },
    {
      label: 'Doanh thu tháng',
      value: formatCurrency(stats.monthly_revenue),
      icon: <DollarSign className="h-5 w-5" />,
      alert: false,
    },
    {
      label: 'Tổng nhân viên',
      value: stats.staff_count,
      icon: <Users className="h-5 w-5" />,
      alert: false,
    },
    {
      label: 'Hoàn thành hôm nay',
      value: stats.completed_jobs_today,
      icon: <CheckCircle className="h-5 w-5" />,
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
