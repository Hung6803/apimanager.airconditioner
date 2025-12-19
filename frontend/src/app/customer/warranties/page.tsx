'use client';

import { useQuery } from '@tanstack/react-query';
import { customerApi, customerKeys } from '@/lib/api/customer';
import { WarrantyCard } from '@/components/customer/warranty-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Shield } from 'lucide-react';

export default function WarrantiesPage() {
  const { data: warranties, isLoading } = useQuery({
    queryKey: customerKeys.warranties(),
    queryFn: customerApi.getWarranties,
  });

  const activeWarranties = warranties?.filter((w) => w.is_valid) ?? [];
  const expiredWarranties = warranties?.filter((w) => !w.is_valid) ?? [];

  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Shield className="h-12 w-12 text-muted-foreground mb-4" />
      <p className="text-muted-foreground">Bạn chưa có bảo hành nào</p>
    </div>
  );

  const LoadingState = () => (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="p-4 border rounded-lg space-y-3">
          <div className="flex items-start gap-3">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-bold">Bảo hành</h1>
        <LoadingState />
      </div>
    );
  }

  if (!warranties || warranties.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-bold">Bảo hành</h1>
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Bảo hành</h1>

      {activeWarranties.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            Còn hiệu lực ({activeWarranties.length})
          </h2>
          <div className="space-y-3">
            {activeWarranties.map((warranty) => (
              <WarrantyCard key={warranty.id} warranty={warranty} />
            ))}
          </div>
        </section>
      )}

      {expiredWarranties.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-3 text-muted-foreground flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-gray-400" />
            Hết hạn ({expiredWarranties.length})
          </h2>
          <div className="space-y-3">
            {expiredWarranties.map((warranty) => (
              <WarrantyCard key={warranty.id} warranty={warranty} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
