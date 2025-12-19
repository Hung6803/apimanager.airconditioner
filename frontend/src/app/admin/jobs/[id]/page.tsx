'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi, adminQueryKeys } from '@/lib/api/admin';
import { AdminJobStatusBadge } from '@/components/admin/job-status-badge';
import { StaffSuggestions } from '@/components/admin/staff-suggestions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Wrench,
  FileText,
} from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import type { AdminJobStatus } from '@/types/admin';

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const jobId = Number(params.id);

  const { data: jobsData, isLoading } = useQuery({
    queryKey: adminQueryKeys.jobs({ id: jobId }),
    queryFn: () => adminApi.getJobs({ id: jobId }),
    enabled: !!jobId,
  });

  const job = jobsData?.items?.[0];

  // Get staff suggestions if job is pending/unassigned
  const { data: suggestions } = useQuery({
    queryKey: adminQueryKeys.suggestions(jobId),
    queryFn: () => adminApi.getStaffSuggestions(jobId),
    enabled: !!job && !job.assigned_staff,
  });

  const assignMutation = useMutation({
    mutationFn: (staffId: number) => adminApi.assignJob(jobId, staffId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.jobs() });
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.stats() });
      toast.success('Phân công thành công');
    },
    onError: () => {
      toast.error('Không thể phân công');
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Không tìm thấy công việc</p>
        <Link href="/admin/jobs">
          <Button variant="outline" className="mt-4">
            Quay lại
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/jobs">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">Công việc #{job.id}</h1>
            <AdminJobStatusBadge status={job.status as AdminJobStatus} />
          </div>
          <p className="text-muted-foreground">{job.service_name}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Job Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Thông tin khách hàng</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>{job.customer_name}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{job.customer_phone}</span>
              </div>
              {job.customer_address && (
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <span>{job.customer_address}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Schedule Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Lịch hẹn</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{formatDate(job.scheduled_date)}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>{job.scheduled_time_slot}</span>
              </div>
            </CardContent>
          </Card>

          {/* Service Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Thông tin dịch vụ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Wrench className="h-4 w-4 text-muted-foreground" />
                <span>{job.service_name}</span>
              </div>
              {job.notes && (
                <div className="flex items-start gap-3">
                  <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <span className="text-muted-foreground">{job.notes}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Đơn hàng</span>
                <span>#{job.order_id}</span>
              </div>
              {job.total && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tổng tiền</span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(job.total)}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Assigned Staff Info */}
          {job.assigned_staff && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Nhân viên thực hiện</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{job.assigned_staff}</p>
                    {job.staff_phone && (
                      <p className="text-sm text-muted-foreground">
                        {job.staff_phone}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Completion Info */}
          {job.status === 'completed' && job.completed_at && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Kết quả hoàn thành</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Thời gian hoàn thành</span>
                  <span>{formatDate(job.completed_at)}</span>
                </div>
                {job.completion_notes && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Ghi chú</p>
                    <p className="p-3 bg-muted rounded-md">{job.completion_notes}</p>
                  </div>
                )}
                {job.signature && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Chữ ký xác nhận</p>
                    <Badge variant="secondary">{job.signature}</Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar - Staff Suggestions */}
        <div>
          {!job.assigned_staff ? (
            <StaffSuggestions
              suggestions={suggestions || []}
              onAssign={(staffId) => assignMutation.mutate(staffId)}
              isLoading={assignMutation.isPending}
            />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Trạng thái</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-4">
                  <AdminJobStatusBadge status={job.status as AdminJobStatus} />
                  <p className="text-sm text-muted-foreground mt-2">
                    Công việc đã được phân công
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
