'use client';

import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { OrderStatusBadge } from './order-status-badge';
import type { Order } from '@/types/customer';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';

interface OrderCardProps {
  order: Order;
}

export function OrderCard({ order }: OrderCardProps) {
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Link href={`/customer/orders/${order.id}`}>
      <Card className="transition-shadow hover:shadow-md cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold">#{order.order_number || order.id}</span>
                <OrderStatusBadge status={order.status} />
              </div>
              <p className="text-sm text-muted-foreground">
                {itemCount} sản phẩm/dịch vụ
              </p>
              <p className="text-sm text-muted-foreground">
                {formatDate(order.created_at)}
              </p>
              <p className="font-semibold text-primary mt-2">
                {formatCurrency(order.total)}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
