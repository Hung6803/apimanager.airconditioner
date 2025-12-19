'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn, formatDate } from '@/lib/utils';
import type { LeaveRequest } from '@/types/staff';
import {
  LEAVE_TYPE_LABELS,
  LEAVE_STATUS_LABELS,
  LEAVE_STATUS_COLORS,
} from '@/types/staff';
import { Calendar, X } from 'lucide-react';

interface LeaveCardProps {
  leave: LeaveRequest;
  showCancel?: boolean;
  onCancel?: () => void;
}

export function LeaveCard({ leave, showCancel, onCancel }: LeaveCardProps) {
  const startDate = formatDate(leave.start_date);
  const endDate = formatDate(leave.end_date);

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline">{LEAVE_TYPE_LABELS[leave.type]}</Badge>
              <Badge
                variant="secondary"
                className={cn(LEAVE_STATUS_COLORS[leave.status])}
              >
                {LEAVE_STATUS_LABELS[leave.status]}
              </Badge>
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

          {showCancel && leave.status === 'pending' && (
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.preventDefault();
                onCancel?.();
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
