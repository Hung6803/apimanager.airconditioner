'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi, adminQueryKeys } from '@/lib/api/admin';
import { LeaveReviewCard } from '@/components/admin/leave-review-card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

export default function LeaveReviewPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('pending');

  // Fetch counts separately for accurate tab numbers
  const { data: counts } = useQuery({
    queryKey: adminQueryKeys.leaveCounts(),
    queryFn: () => adminApi.getLeaveCounts(),
  });

  const { data, isLoading } = useQuery({
    queryKey: adminQueryKeys.leaveRequests({ status: statusFilter !== 'all' ? statusFilter : undefined }),
    queryFn: () =>
      adminApi.getLeaveRequests({
        status: statusFilter !== 'all' ? statusFilter : undefined,
      }),
  });

  const reviewMutation = useMutation({
    mutationFn: ({
      id,
      action,
      note,
    }: {
      id: number;
      action: 'approve' | 'reject';
      note?: string;
    }) => adminApi.reviewLeave(id, action, note),
    onSuccess: (_, { action }) => {
      // Invalidate all leave queries regardless of filter params
      queryClient.invalidateQueries({ queryKey: ['admin', 'leave'] });
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.stats() });
      toast.success(
        action === 'approve' ? 'Đã duyệt đơn nghỉ phép' : 'Đã từ chối đơn nghỉ phép'
      );
    },
    onError: () => {
      toast.error('Không thể xử lý đơn nghỉ phép');
    },
  });

  const handleReview = (id: number, action: 'approve' | 'reject', note?: string) => {
    reviewMutation.mutate({ id, action, note });
  };

  const pendingCount = counts?.pending ?? 0;
  const approvedCount = counts?.approved ?? 0;
  const rejectedCount = counts?.rejected ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Duyệt đơn nghỉ phép</h1>
        <p className="text-muted-foreground">
          Xem xét và duyệt các đơn xin nghỉ phép của nhân viên
        </p>
      </div>

      {/* Tabs for filtering */}
      <Tabs value={statusFilter} onValueChange={setStatusFilter}>
        <TabsList>
          <TabsTrigger value="pending">
            Chờ duyệt ({pendingCount})
          </TabsTrigger>
          <TabsTrigger value="approved">
            Đã duyệt ({approvedCount})
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Từ chối ({rejectedCount})
          </TabsTrigger>
          <TabsTrigger value="all">Tất cả</TabsTrigger>
        </TabsList>

        <TabsContent value={statusFilter} className="mt-6">
          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-64" />
              ))}
            </div>
          ) : data?.items.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              Không có đơn nghỉ phép nào
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data?.items.map((leave) => (
                <LeaveReviewCard
                  key={leave.id}
                  leave={leave}
                  onApprove={(note) => handleReview(leave.id, 'approve', note)}
                  onReject={(note) => handleReview(leave.id, 'reject', note)}
                  isLoading={reviewMutation.isPending}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
