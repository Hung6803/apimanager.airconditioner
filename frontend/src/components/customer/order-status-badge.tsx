'use client';

import { Badge } from '@/components/ui/badge';
import type { OrderStatus } from '@/types/customer';
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/types/customer';

interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  return (
    <Badge
      className={`${ORDER_STATUS_COLORS[status]} ${className ?? ''}`}
      role="status"
      aria-label={`Trạng thái đơn hàng: ${ORDER_STATUS_LABELS[status]}`}
    >
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  );
}
