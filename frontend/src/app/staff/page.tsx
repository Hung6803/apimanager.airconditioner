'use client';

import { useAuth } from '@/lib/auth/context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Briefcase, Clock, CheckCircle, AlertCircle } from 'lucide-react';

export default function StaffDashboard() {
  const { user } = useAuth();

  // Placeholder stats - will be replaced with real data
  const stats = [
    { title: 'Công việc hôm nay', value: '3', icon: Briefcase, color: 'text-blue-500' },
    { title: 'Đang chờ', value: '2', icon: Clock, color: 'text-yellow-500' },
    { title: 'Hoàn thành', value: '15', icon: CheckCircle, color: 'text-green-500' },
    { title: 'Cần xử lý', value: '1', icon: AlertCircle, color: 'text-red-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold">Xin chào, {user?.username || 'Nhân viên'}!</h1>
        <p className="text-muted-foreground">Tổng quan công việc của bạn</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="flex items-center gap-4 p-6">
              <stat.icon className={`h-8 w-8 ${stat.color}`} />
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Today's Jobs */}
      <Card>
        <CardHeader>
          <CardTitle>Công việc hôm nay</CardTitle>
          <CardDescription>Danh sách công việc cần thực hiện</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            Chức năng sẽ được triển khai trong Phase 3
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
