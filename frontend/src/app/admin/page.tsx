'use client';

import { useAuth } from '@/lib/auth/context';
import { useQuery } from '@tanstack/react-query';
import { adminApi, adminQueryKeys } from '@/lib/api/admin';
import { StatsGrid } from '@/components/admin/stats-grid';
import { AlertsList } from '@/components/admin/alerts-list';
import { QuickActions } from '@/components/admin/quick-actions';
import { RecentJobs } from '@/components/admin/recent-jobs';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminDashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: adminQueryKeys.stats(),
    queryFn: adminApi.getDashboardStats,
  });

  const { data: jobsData, isLoading: jobsLoading } = useQuery({
    queryKey: adminQueryKeys.jobs({ limit: 5 }),
    queryFn: () => adminApi.getJobs({ limit: 5 }),
  });

  const { data: leavesData } = useQuery({
    queryKey: adminQueryKeys.leaveRequests({ status: 'pending' }),
    queryFn: () => adminApi.getLeaveRequests({ status: 'pending' }),
  });

  // Build alerts from data
  const alerts: Array<{ type: 'warning' | 'info'; message: string }> = [];

  if (stats?.jobs_pending && stats.jobs_pending > 0) {
    alerts.push({
      type: 'warning',
      message: `${stats.jobs_pending} công việc chưa được phân công`,
    });
  }

  if (stats?.leave_requests_pending && stats.leave_requests_pending > 0) {
    alerts.push({
      type: 'info',
      message: `${stats.leave_requests_pending} đơn nghỉ phép đang chờ duyệt`,
    });
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold">Xin chào, {user?.username || 'Admin'}!</h1>
        <p className="text-muted-foreground">Tổng quan hệ thống quản lý dịch vụ điều hòa</p>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && <AlertsList alerts={alerts} />}

      {/* Stats Grid */}
      {statsLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : stats ? (
        <StatsGrid stats={stats} />
      ) : null}

      {/* Quick Actions */}
      <QuickActions
        unassignedCount={stats?.jobs_pending || 0}
        pendingLeavesCount={leavesData?.total || 0}
      />

      {/* Recent Jobs */}
      {jobsLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <RecentJobs jobs={jobsData?.items || []} />
      )}
    </div>
  );
}
