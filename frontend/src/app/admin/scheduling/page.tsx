'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Calendar as CalendarIcon, ClipboardList, CheckCircle2 } from 'lucide-react';

import { adminApi, adminQueryKeys } from '@/lib/api/admin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import {
  ADMIN_JOB_STATUS_LABELS,
  ADMIN_JOB_STATUS_COLORS,
} from '@/types/admin';

export default function SchedulingPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const dateStr = format(selectedDate, 'yyyy-MM-dd');

  // Fetch pending orders without jobs for the selected date
  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: adminQueryKeys.orders({
      preferred_date: dateStr,
      status: 'pending',
      has_job: false,
    }),
    queryFn: () =>
      adminApi.getOrders({
        preferred_date: dateStr,
        status: 'pending',
        has_job: false,
        limit: 50,
      }),
  });

  // Fetch jobs for the selected date (use date_from and date_to with same value for exact date)
  const { data: jobsData, isLoading: jobsLoading } = useQuery({
    queryKey: adminQueryKeys.jobs({ date_from: dateStr, date_to: dateStr }),
    queryFn: () => adminApi.getJobs({ date_from: dateStr, date_to: dateStr }),
  });

  const pendingOrders = ordersData?.items ?? [];
  const allJobs = jobsData?.items ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Lịch trình phân công</h1>
        <p className="text-muted-foreground">
          Xem lịch trình công việc theo ngày. Tạo công việc tại tab Đơn hàng.
        </p>
      </div>

      {/* Main content: 2-column layout */}
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Left column: Calendar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" />
              Chọn ngày
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  if (date) {
                    setSelectedDate(date);
                  }
                }}
                locale={vi}
                className="rounded-md border max-w-full sm:min-w-[280px]"
              />
            </div>
            <div className="mt-4 text-center">
              <Badge variant="outline" className="text-sm">
                {format(selectedDate, 'EEEE, dd/MM/yyyy', { locale: vi })}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Right column: Orders and Jobs */}
        <div className="space-y-6">
          {/* Pending orders without jobs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ClipboardList className="h-4 w-4" />
                Đơn hàng chưa tạo công việc ({pendingOrders.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {ordersLoading ? (
                <Skeleton className="h-32" />
              ) : pendingOrders.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  Không có đơn hàng nào chờ tạo công việc trong ngày này
                </p>
              ) : (
                <div className="space-y-3">
                  {pendingOrders.map((order) => (
                    <div
                      key={order.id}
                      className="p-3 border rounded-lg bg-muted/30"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">
                            #{order.order_number || order.id}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {order.customer_name} • {order.customer_phone}
                          </p>
                        </div>
                        <Badge variant="secondary">
                          {order.preferred_time_slot || 'Chưa chọn giờ'}
                        </Badge>
                      </div>
                      <p className="text-sm mt-2 text-muted-foreground">{order.address}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm">
                          {order.service_types?.join(', ') || 'Không có dịch vụ'}
                        </span>
                        <span className="text-sm font-medium">
                          {formatCurrency(order.total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Jobs for the day */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Công việc trong ngày ({allJobs.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {jobsLoading ? (
                <Skeleton className="h-32" />
              ) : allJobs.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  Chưa có công việc nào trong ngày này
                </p>
              ) : (
                <div className="space-y-2">
                  {allJobs.map((job) => (
                    <div
                      key={job.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">
                            #{job.order_number} - {job.service_name}
                          </p>
                          <Badge
                            variant="secondary"
                            className={ADMIN_JOB_STATUS_COLORS[job.status]}
                          >
                            {ADMIN_JOB_STATUS_LABELS[job.status]}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {job.customer_name} • {job.address}
                        </p>
                      </div>
                      <div className="text-right">
                        {job.assigned_staff ? (
                          <Badge>{job.assigned_staff}</Badge>
                        ) : (
                          <Badge variant="outline">Chưa phân công</Badge>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          {job.scheduled_time_slot}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
