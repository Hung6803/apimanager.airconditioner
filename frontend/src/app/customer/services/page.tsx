'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { customerApi, customerKeys } from '@/lib/api/customer';
import { ServiceCard } from '@/components/customer/service-card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Service } from '@/types/customer';

export default function ServicesPage() {
  const router = useRouter();

  const { data: services, isLoading } = useQuery({
    queryKey: customerKeys.services(),
    queryFn: customerApi.getServices,
  });

  const handleSelectService = (service: Service) => {
    router.push(`/customer/orders/new?service=${service.id}`);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Dịch vụ</h1>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-4 border rounded-lg space-y-3">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-5 w-1/4" />
            </div>
          ))}
        </div>
      ) : services && services.length > 0 ? (
        <div className="space-y-4">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onSelect={handleSelectService}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <p>Không có dịch vụ nào</p>
        </div>
      )}
    </div>
  );
}
