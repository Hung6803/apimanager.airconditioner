'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { FinanceOrder } from '@/types/admin';

interface OrdersTableProps {
  orders: FinanceOrder[];
}

const statusColors: Record<string, string> = {
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  pending: 'bg-yellow-100 text-yellow-800',
};

export function OrdersTable({ orders }: OrdersTableProps) {
  if (orders.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Không có đơn hàng nào trong khoảng thời gian này
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Mã đơn</TableHead>
            <TableHead>Khách hàng</TableHead>
            <TableHead>Dịch vụ</TableHead>
            <TableHead>Ngày hoàn thành</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead className="text-right">Doanh thu</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-medium">#{order.order_number}</TableCell>
              <TableCell>{order.customer_name}</TableCell>
              <TableCell>{order.service_name}</TableCell>
              <TableCell>{formatDate(order.completed_at)}</TableCell>
              <TableCell>
                <Badge
                  variant="secondary"
                  className={statusColors[order.status] || ''}
                >
                  {order.status === 'completed' ? 'Hoàn thành' : order.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right font-medium text-green-600">
                {formatCurrency(order.total)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
