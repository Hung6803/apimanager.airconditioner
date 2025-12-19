'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn, formatDate } from '@/lib/utils';
import type { AdminLeaveRequest } from '@/types/admin';
import { LEAVE_TYPE_LABELS } from '@/types/staff';
import { Calendar, User, Check, X } from 'lucide-react';

interface LeaveReviewCardProps {
  leave: AdminLeaveRequest;
  onApprove?: (note?: string) => void;
  onReject?: (note?: string) => void;
  isLoading?: boolean;
  readonly?: boolean;
}

const statusLabels = {
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  rejected: 'Từ chối',
};

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

export function LeaveReviewCard({
  leave,
  onApprove,
  onReject,
  isLoading,
  readonly,
}: LeaveReviewCardProps) {
  const [rejectReason, setRejectReason] = useState('');
  const [rejectOpen, setRejectOpen] = useState(false);

  const handleReject = () => {
    onReject?.(rejectReason);
    setRejectOpen(false);
    setRejectReason('');
  };

  const startDate = formatDate(leave.start_date);
  const endDate = formatDate(leave.end_date);

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                {LEAVE_TYPE_LABELS[leave.type]}
              </Badge>
              <Badge
                variant="secondary"
                className={cn(statusColors[leave.status])}
              >
                {statusLabels[leave.status]}
              </Badge>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{leave.staff_name}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>
                {startDate === endDate
                  ? startDate
                  : `${startDate} - ${endDate}`}
              </span>
            </div>

            <p className="text-sm">{leave.reason}</p>

            {leave.reviewer_note && (
              <p className="text-sm text-muted-foreground italic">
                Ghi chú: {leave.reviewer_note}
              </p>
            )}
          </div>

          {!readonly && leave.status === 'pending' && (
            <div className="flex gap-2">
              <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <X className="h-4 w-4 mr-1" />
                    Từ chối
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Từ chối đơn nghỉ phép</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Textarea
                      placeholder="Nhập lý do từ chối (tùy chọn)..."
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      rows={3}
                    />
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="outline"
                        onClick={() => setRejectOpen(false)}
                      >
                        Hủy
                      </Button>
                      <Button variant="destructive" onClick={handleReject}>
                        Xác nhận từ chối
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Button size="sm" onClick={() => onApprove?.()} disabled={isLoading}>
                <Check className="h-4 w-4 mr-1" />
                Duyệt
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
