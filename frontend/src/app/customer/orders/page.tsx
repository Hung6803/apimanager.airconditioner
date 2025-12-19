'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { customerApi, customerKeys } from '@/lib/api/customer';
import { OrderListItem } from '@/components/customer/order-list-item';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Order, OrderStatus } from '@/types/customer';
import { Plus, Package } from 'lucide-react';

const ACTIVE_STATUSES: OrderStatus[] = [
  'pending',
  'pending_payment',
  'confirmed',
  'assigned',
  'in_progress',
];
const PAST_STATUSES: OrderStatus[] = ['completed', 'cancelled'];

export default function OrdersPage() {
  const { data: orders, isLoading } = useQuery({
    queryKey: customerKeys.orderList(),
    queryFn: () => customerApi.getOrders(),
  });

  const activeOrders = orders?.filter((o) => ACTIVE_STATUSES.includes(o.status)) ?? [];
  const pastOrders = orders?.filter((o) => PAST_STATUSES.includes(o.status)) ?? [];

  const EmptyState = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Package className="h-12 w-12 text-muted-foreground mb-4" />
      <p className="text-muted-foreground mb-4">{message}</p>
      <Link href="/customer/services">
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Đặt dịch vụ ngay
        </Button>
      </Link>
    </div>
  );

  const LoadingState = () => (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="p-4 border rounded-lg space-y-3">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-20" />
          </div>
          <Skeleton className="h-4 w-3/4" />
          <div className="flex justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Đơn hàng</h1>
        <Link href="/customer/orders/new">
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Đặt hàng
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="w-full">
          <TabsTrigger value="active" className="flex-1">
            Đang xử lý
            {activeOrders.length > 0 && (
              <span className="ml-2 bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-xs">
                {activeOrders.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="history" className="flex-1">
            Lịch sử
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-4">
          {isLoading ? (
            <LoadingState />
          ) : activeOrders.length > 0 ? (
            <div className="space-y-3">
              {activeOrders.map((order) => (
                <OrderListItem key={order.id} order={order} />
              ))}
            </div>
          ) : (
            <EmptyState message="Bạn chưa có đơn hàng nào đang xử lý" />
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          {isLoading ? (
            <LoadingState />
          ) : pastOrders.length > 0 ? (
            <div className="space-y-3">
              {pastOrders.map((order) => (
                <OrderListItem key={order.id} order={order} />
              ))}
            </div>
          ) : (
            <EmptyState message="Chưa có lịch sử đơn hàng" />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
