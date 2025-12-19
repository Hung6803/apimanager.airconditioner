'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { paymentApi, paymentKeys } from '@/lib/api/payment';
import { customerKeys } from '@/lib/api/customer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/loading';
import { formatCurrency } from '@/lib/utils';
import { CheckCircle, AlertCircle, QrCode } from 'lucide-react';

interface PaymentSectionProps {
  orderId: number;
  amount: number;
}

export function PaymentSection({ orderId, amount }: PaymentSectionProps) {
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Create payment mutation
  const createPayment = useMutation({
    mutationFn: () => paymentApi.create({ order_id: orderId, amount }),
    onSuccess: (data) => setPaymentId(data.id),
  });

  // Poll payment status
  const { data: payment, isLoading: statusLoading } = useQuery({
    queryKey: paymentKeys.status(paymentId!),
    queryFn: () => paymentApi.getStatus(paymentId!),
    enabled: !!paymentId,
    refetchInterval: (query) => {
      // Stop polling when completed or failed
      const status = query.state.data?.status;
      if (status === 'completed' || status === 'failed' || status === 'expired') {
        return false;
      }
      return 5000; // Poll every 5 seconds
    },
  });

  // Create payment on mount
  useEffect(() => {
    if (!paymentId && !createPayment.isPending) {
      createPayment.mutate();
    }
  }, [paymentId, createPayment]);

  // Invalidate order when payment completes
  useEffect(() => {
    if (payment?.status === 'completed') {
      queryClient.invalidateQueries({ queryKey: customerKeys.orderDetail(orderId) });
      queryClient.invalidateQueries({ queryKey: customerKeys.orders() });
    }
  }, [payment?.status, queryClient, orderId]);

  // Loading state
  if (!paymentId || createPayment.isPending || statusLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <LoadingSpinner className="mr-2" />
          <span>Đang tạo mã thanh toán...</span>
        </CardContent>
      </Card>
    );
  }

  // Payment completed
  if (payment?.status === 'completed') {
    return (
      <Card className="bg-green-50 border-green-200">
        <CardContent className="flex items-center gap-3 py-6">
          <CheckCircle className="h-8 w-8 text-green-600" />
          <div>
            <p className="font-semibold text-green-700">Thanh toán thành công!</p>
            <p className="text-sm text-green-600">
              Mã giao dịch: {payment.transaction_code}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Payment failed or expired
  if (payment?.status === 'failed' || payment?.status === 'expired') {
    return (
      <Card className="bg-red-50 border-red-200">
        <CardContent className="flex items-center gap-3 py-6">
          <AlertCircle className="h-8 w-8 text-red-600" />
          <div>
            <p className="font-semibold text-red-700">
              {payment.status === 'expired' ? 'Mã thanh toán đã hết hạn' : 'Thanh toán thất bại'}
            </p>
            <p className="text-sm text-red-600">
              Vui lòng thử lại hoặc liên hệ hỗ trợ
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show QR code
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <QrCode className="h-5 w-5" />
          Thanh toán qua VietQR
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {payment?.qr_url ? (
          <div className="flex justify-center">
            <img
              src={payment.qr_url}
              alt="VietQR Code"
              className="w-48 h-48 border rounded-lg"
            />
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center">
              <LoadingSpinner />
            </div>
          </div>
        )}

        <div className="text-center space-y-2">
          <p className="text-2xl font-bold text-primary">
            {formatCurrency(amount)}
          </p>
          {payment?.transaction_code && (
            <p className="text-sm text-muted-foreground">
              Mã giao dịch: <code className="bg-gray-100 px-2 py-0.5 rounded">{payment.transaction_code}</code>
            </p>
          )}
        </div>

        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <p className="text-sm text-blue-700">
            Quét mã QR bằng ứng dụng ngân hàng để thanh toán
          </p>
          <p className="text-xs text-blue-600 mt-1">
            Trạng thái sẽ tự động cập nhật sau khi thanh toán
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
