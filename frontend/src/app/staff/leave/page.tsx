'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { staffApi, staffQueryKeys } from '@/lib/api/staff';
import { LeaveCard } from '@/components/staff/leave-card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import Link from 'next/link';
import { Plus } from 'lucide-react';

export default function LeavePage() {
  const queryClient = useQueryClient();

  const { data: leaveRequests, isLoading } = useQuery({
    queryKey: staffQueryKeys.leaveRequests(),
    queryFn: staffApi.getLeaveRequests,
  });

  const cancelLeave = useMutation({
    mutationFn: (id: number) => staffApi.cancelLeaveRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffQueryKeys.leaveRequests() });
      toast.success('Đã hủy đơn nghỉ phép');
    },
    onError: () => {
      toast.error('Không thể hủy đơn nghỉ phép');
    },
  });

  const pending = leaveRequests?.filter((l) => l.status === 'pending') || [];
  const past = leaveRequests?.filter((l) => l.status !== 'pending') || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Nghỉ phép</h1>
        <Button asChild>
          <Link href="/staff/leave/new">
            <Plus className="h-4 w-4 mr-2" />
            Tạo đơn
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <>
          {/* Pending requests */}
          <section>
            <h2 className="text-lg font-semibold mb-3">
              Đang chờ duyệt ({pending.length})
            </h2>
            {pending.length > 0 ? (
              <div className="space-y-3">
                {pending.map((leave) => (
                  <LeaveCard
                    key={leave.id}
                    leave={leave}
                    showCancel
                    onCancel={() => cancelLeave.mutate(leave.id)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8 border rounded-lg">
                Không có đơn đang chờ duyệt
              </p>
            )}
          </section>

          {/* Past requests */}
          <section>
            <h2 className="text-lg font-semibold mb-3">Lịch sử</h2>
            {past.length > 0 ? (
              <div className="space-y-3">
                {past.map((leave) => (
                  <LeaveCard key={leave.id} leave={leave} />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8 border rounded-lg">
                Chưa có lịch sử nghỉ phép
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
