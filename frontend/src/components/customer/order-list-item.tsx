'use client';

import Link from 'next/link';
import { OrderStatusBadge } from './order-status-badge';
import type { Order } from '@/types/customer';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';

interface OrderListItemProps {
  order: Order;
}

export function OrderListItem({ order }: OrderListItemProps) {
  const firstItem = order.items[0];
  const remainingCount = Math.max(0, (order.items?.length ?? 0) - 1);
  const firstItemName = firstItem?.item_name ?? 'Đơn hàng';

  return (
    <Link
      href={`/customer/orders/${order.id}`}
      className="flex items-center justify-between p-4 bg-white rounded-lg border hover:shadow-sm transition-shadow"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-sm">#{order.order_number || order.id}</span>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="text-sm truncate text-muted-foreground">
          {firstItemName}
          {remainingCount > 0 && ` +${remainingCount} khác`}
        </p>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-muted-foreground">
            {formatDate(order.created_at)}
          </span>
          <span className="font-semibold text-sm text-primary">
            {formatCurrency(order.total)}
          </span>
        </div>
      </div>
      <ChevronRight className="h-5 w-5 text-muted-foreground ml-2 shrink-0" />
    </Link>
  );
}
