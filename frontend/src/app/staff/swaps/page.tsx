'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { staffApi, staffQueryKeys } from '@/lib/api/staff';
import { SwapCard } from '@/components/staff/swap-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

export default function SwapsPage() {
  const queryClient = useQueryClient();

  const { data: received, isLoading: receivedLoading } = useQuery({
    queryKey: staffQueryKeys.swapsReceived(),
    queryFn: staffApi.getReceivedSwaps,
  });

  const { data: sent, isLoading: sentLoading } = useQuery({
    queryKey: staffQueryKeys.swapsSent(),
    queryFn: staffApi.getSentSwaps,
  });

  const handleSwap = useMutation({
    mutationFn: ({ id, action }: { id: number; action: 'accept' | 'reject' }) =>
      action === 'accept' ? staffApi.acceptSwap(id) : staffApi.rejectSwap(id),
    onSuccess: (_, { action }) => {
      queryClient.invalidateQueries({ queryKey: staffQueryKeys.swapsReceived() });
      queryClient.invalidateQueries({ queryKey: staffQueryKeys.swapsSent() });
      // Use partial key to match all jobs queries regardless of date params
      queryClient.invalidateQueries({ queryKey: ['staff', 'jobs'] });
      toast.success(
        action === 'accept' ? 'Đã chấp nhận đổi ca' : 'Đã từ chối đổi ca'
      );
    },
    onError: () => {
      toast.error('Không thể xử lý yêu cầu đổi ca');
    },
  });

  const isLoading = receivedLoading || sentLoading;
  const pendingReceived = received?.filter((s) => s.status === 'pending') || [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Đổi ca</h1>

      <Tabs defaultValue="received" className="w-full">
        <TabsList className="w-full grid grid-cols-2">
          <TabsTrigger value="received">
            Nhận được ({received?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="sent">
            Đã gửi ({sent?.length || 0})
          </TabsTrigger>
        </TabsList>

        {isLoading ? (
          <div className="space-y-3 mt-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-36" />
            ))}
          </div>
        ) : (
          <>
            <TabsContent value="received" className="space-y-3 mt-4">
              {received && received.length > 0 ? (
                received.map((swap) => (
                  <SwapCard
                    key={swap.id}
                    swap={swap}
                    onAccept={
                      swap.status === 'pending'
                        ? () => handleSwap.mutate({ id: swap.id, action: 'accept' })
                        : undefined
                    }
                    onReject={
                      swap.status === 'pending'
                        ? () => handleSwap.mutate({ id: swap.id, action: 'reject' })
                        : undefined
                    }
                  />
                ))
              ) : (
                <EmptyState message="Không có yêu cầu đổi ca nào" />
              )}
            </TabsContent>

            <TabsContent value="sent" className="space-y-3 mt-4">
              {sent && sent.length > 0 ? (
                sent.map((swap) => <SwapCard key={swap.id} swap={swap} />)
              ) : (
                <EmptyState message="Bạn chưa gửi yêu cầu đổi ca nào" />
              )}
            </TabsContent>
          </>
        )}
      </Tabs>

      {pendingReceived.length > 0 && (
        <p className="text-sm text-muted-foreground text-center">
          Bạn có {pendingReceived.length} yêu cầu đổi ca đang chờ xử lý
        </p>
      )}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <p className="text-muted-foreground text-center py-8 border rounded-lg">
      {message}
    </p>
  );
}
