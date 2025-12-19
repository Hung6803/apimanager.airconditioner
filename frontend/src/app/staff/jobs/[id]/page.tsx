'use client';

import { use } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { staffApi, staffQueryKeys } from '@/lib/api/staff';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { JobStatusBadge } from '@/components/staff/job-status-badge';
import { CompleteJobForm } from '@/components/staff/complete-job-form';
import { TransferJobForm } from '@/components/staff/transfer-job-form';
import { formatDate, formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  Calendar,
  Clock,
  FileText,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = use(params);
  const queryClient = useQueryClient();
  const router = useRouter();
  const [completeOpen, setCompleteOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  const { data: job, isLoading } = useQuery({
    queryKey: staffQueryKeys.job(id),
    queryFn: () => staffApi.getJob(id),
  });

  const acceptJob = useMutation({
    mutationFn: () => staffApi.acceptJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffQueryKeys.all });
      toast.success('Đã nhận việc thành công');
    },
    onError: () => {
      toast.error('Không thể nhận việc');
    },
  });

  const startJob = useMutation({
    mutationFn: () => staffApi.startJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffQueryKeys.all });
      toast.success('Đã bắt đầu công việc');
    },
    onError: () => {
      toast.error('Không thể bắt đầu công việc');
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-24" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Không tìm thấy công việc</p>
        <Button variant="link" asChild>
          <Link href="/staff/jobs">Quay lại danh sách</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">Công việc #{job.id}</h1>
            <p className="text-muted-foreground">{job.service_name}</p>
          </div>
        </div>
        <JobStatusBadge status={job.status} />
      </div>

      {/* Customer info */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Thông tin khách hàng</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span>{job.customer_name}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span>{job.customer_phone}</span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
            <span className="flex-1">{job.address}</span>
          </div>

          <div className="flex gap-2 pt-2">
            <Button variant="outline" size="sm" asChild className="flex-1">
              <a href={`tel:${job.customer_phone}`}>
                <Phone className="h-4 w-4 mr-2" />
                Gọi điện
              </a>
            </Button>
            <Button variant="outline" size="sm" asChild className="flex-1">
              <a
                href={`https://maps.google.com?q=${encodeURIComponent(job.address)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Chỉ đường
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Schedule */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Lịch hẹn</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>{formatDate(job.scheduled_date)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>{job.scheduled_time_slot}</span>
          </div>
        </CardContent>
      </Card>

      {/* Job items */}
      {job.items && job.items.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Chi tiết công việc</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {job.items.map((item, i) => (
                <li key={i} className="flex justify-between text-sm">
                  <span>{item.name}</span>
                  <span className="text-muted-foreground">x{item.quantity}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      {job.notes && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Ghi chú
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{job.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Action buttons based on status */}
      <div className="flex gap-3 sticky bottom-20 md:bottom-4 bg-gray-50 py-4 -mx-4 px-4 md:mx-0 md:px-0">
        {job.status === 'assigned' && (
          <>
            <Button
              onClick={() => acceptJob.mutate()}
              disabled={acceptJob.isPending}
              className="flex-1"
            >
              {acceptJob.isPending ? 'Đang xử lý...' : 'Nhận việc'}
            </Button>
            <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">Chuyển</Button>
              </DialogTrigger>
              <DialogContent>
                <TransferJobForm
                  jobId={job.id}
                  onSuccess={() => setTransferOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </>
        )}

        {job.status === 'accepted' && (
          <Button
            onClick={() => startJob.mutate()}
            disabled={startJob.isPending}
            className="flex-1"
          >
            {startJob.isPending ? 'Đang xử lý...' : 'Bắt đầu làm'}
          </Button>
        )}

        {job.status === 'in_progress' && (
          <Dialog open={completeOpen} onOpenChange={setCompleteOpen}>
            <DialogTrigger asChild>
              <Button className="flex-1">Hoàn thành</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <CompleteJobForm
                jobId={job.id}
                onSuccess={() => setCompleteOpen(false)}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}
