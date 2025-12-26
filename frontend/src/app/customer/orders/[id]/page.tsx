'use client';

import { use } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { customerApi, customerKeys } from '@/lib/api/customer';
import { OrderStatusBadge, PaymentSection } from '@/components/customer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadingSpinner } from '@/components/shared/loading';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { PREFERRED_TIME_LABELS } from '@/types/customer';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  User,
  Phone,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: order, isLoading } = useQuery({
    queryKey: customerKeys.orderDetail(id),
    queryFn: () => customerApi.getOrder(id),
  });

  const cancelMutation = useMutation({
    mutationFn: () => customerApi.cancelOrder(id),
    onSuccess: () => {
      toast.success('Đã hủy đơn hàng');
      queryClient.invalidateQueries({ queryKey: customerKeys.orderDetail(id) });
      queryClient.invalidateQueries({ queryKey: customerKeys.orders() });
    },
    onError: () => {
      toast.error('Không thể hủy đơn hàng');
    },
  });

  const handleCancel = () => {
    if (confirm('Bạn có chắc muốn hủy đơn hàng này?')) {
      cancelMutation.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Không tìm thấy đơn hàng</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push('/customer')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Quay lại
        </Button>
      </div>
    );
  }

  const canCancel = ['pending', 'pending_payment'].includes(order.status);
  const showPayment = order.status === 'pending_payment';
  const preferredTimeKey = order.preferred_time ?? order.preferred_time_slot ?? null;
  const preferredTimeLabel = preferredTimeKey
    ? PREFERRED_TIME_LABELS[preferredTimeKey]
    : 'Chưa cập nhật';

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/customer')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-xl font-bold">Đơn hàng #{order.order_number || order.id}</h1>
          <p className="text-sm text-muted-foreground">
            {formatDateTime(order.created_at)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* Payment Section */}
      {showPayment && (
        <PaymentSection orderId={Number(order.id)} amount={order.total} />
      )}

      {/* Order Items */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Chi tiết đơn hàng</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between items-start">
              <div className="flex-1">
                <p className="font-medium">{item.item_name}</p>
                <p className="text-sm text-muted-foreground">
                  {item.type === 'product' ? 'Sản phẩm' : 'Dịch vụ'} x{item.quantity}
                </p>
              </div>
              <p className="font-medium">{formatCurrency(item.total)}</p>
            </div>
          ))}
          <Separator />
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tạm tính</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Giảm giá</span>
              <span>-{formatCurrency(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between font-semibold text-lg">
            <span>Tổng cộng</span>
            <span className="text-primary">{formatCurrency(order.total)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Delivery Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Thông tin giao hàng</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-sm">{order.address}</p>
          </div>
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm">{order.preferred_date}</p>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm">{preferredTimeLabel}</p>
          </div>
          {order.notes && (
            <div className="bg-gray-50 rounded-lg p-3 mt-3">
              <p className="text-sm text-muted-foreground">Ghi chú:</p>
              <p className="text-sm">{order.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assigned Staff */}
      {order.assigned_staff && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Nhân viên thực hiện</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 rounded-full p-2">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{order.assigned_staff.name}</p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  {order.assigned_staff.phone}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      {canCancel && (
        <Button
          variant="destructive"
          className="w-full"
          onClick={handleCancel}
          disabled={cancelMutation.isPending}
        >
          {cancelMutation.isPending ? (
            <>
              <LoadingSpinner className="mr-2" />
              Đang hủy...
            </>
          ) : (
            'Hủy đơn hàng'
          )}
        </Button>
      )}
    </div>
  );
}
