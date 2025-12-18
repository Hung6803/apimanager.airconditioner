'use client';

import { useAuth } from '@/lib/auth/context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Briefcase, DollarSign, ClipboardList } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();

  // Placeholder stats - will be replaced with real API data
  const stats = [
    { title: 'Nhân viên', value: '12', icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
    { title: 'Công việc hôm nay', value: '8', icon: Briefcase, color: 'text-green-500', bg: 'bg-green-50' },
    { title: 'Đơn hàng mới', value: '15', icon: ClipboardList, color: 'text-orange-500', bg: 'bg-orange-50' },
    { title: 'Doanh thu tháng', value: '45M', icon: DollarSign, color: 'text-purple-500', bg: 'bg-purple-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold">Xin chào, {user?.username || 'Admin'}!</h1>
        <p className="text-muted-foreground">Tổng quan hệ thống quản lý dịch vụ điều hòa</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="flex items-center gap-4 p-6">
              <div className={`rounded-lg p-3 ${stat.bg}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Công việc chưa phân công</CardTitle>
            <CardDescription>Danh sách công việc cần phân công nhân viên</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-center py-8">
              Chức năng sẽ được triển khai trong Phase 4
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Yêu cầu nghỉ phép</CardTitle>
            <CardDescription>Đơn nghỉ phép đang chờ duyệt</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-center py-8">
              Chức năng sẽ được triển khai trong Phase 4
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
