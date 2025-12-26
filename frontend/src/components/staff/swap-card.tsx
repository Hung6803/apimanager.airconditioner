'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn, formatDate } from '@/lib/utils';
import type { SwapRequest } from '@/types/staff';
import { SWAP_STATUS_LABELS, SWAP_STATUS_COLORS } from '@/types/staff';
import { ArrowRightLeft, Calendar, Check, X } from 'lucide-react';

interface SwapCardProps {
  swap: SwapRequest;
  onAccept?: () => void;
  onReject?: () => void;
}

export function SwapCard({ swap, onAccept, onReject }: SwapCardProps) {
  const showActions = swap.status === 'pending' && onAccept && onReject;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">#{swap.order_number}</span>
            </div>
            <Badge
              variant="secondary"
              className={cn(SWAP_STATUS_COLORS[swap.status])}
            >
              {SWAP_STATUS_LABELS[swap.status]}
            </Badge>
          </div>

          <p className="text-sm font-medium">{swap.job_service}</p>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(swap.job_date)}</span>
          </div>

          <div className="text-sm">
            <span className="text-muted-foreground">Từ: </span>
            <span>{swap.from_staff_name}</span>
            <span className="text-muted-foreground"> → </span>
            <span>{swap.to_staff_name}</span>
          </div>

          <p className="text-sm text-muted-foreground">{swap.reason}</p>

          {showActions && (
            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={onReject}
              >
                <X className="h-4 w-4 mr-1" />
                Từ chối
              </Button>
              <Button
                size="sm"
                className="flex-1"
                onClick={onAccept}
              >
                <Check className="h-4 w-4 mr-1" />
                Chấp nhận
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
