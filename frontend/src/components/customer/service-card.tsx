'use client';

import { memo, useCallback, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Service } from '@/types/customer';
import { SERVICE_CATEGORIES } from '@/types/customer';
import { formatCurrency } from '@/lib/utils';
import { Clock, ArrowRight } from 'lucide-react';

interface ServiceCardProps {
  service: Service;
  onSelect?: (service: Service) => void;
}

// Move outside component to avoid recreation
function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}p` : `${hours} giờ`;
}

export const ServiceCard = memo(
  function ServiceCard({ service, onSelect }: ServiceCardProps) {
    const handleSelect = useCallback(() => {
      onSelect?.(service);
    }, [onSelect, service]);

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <Badge variant="outline" className="mb-2">
              {SERVICE_CATEGORIES[service.category]}
            </Badge>
            <h3 className="font-semibold text-lg">{service.name}</h3>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {service.description}
            </p>
            <div className="flex items-center gap-4 mt-3">
              <span className="text-primary font-bold text-lg">
                {formatCurrency(service.base_price)}
              </span>
              <span className="text-sm text-muted-foreground flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                {formatDuration(service.estimated_duration)}
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0"
            onClick={handleSelect}
          >
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </CardContent>
    </Card>
    );
  },
  (prev, next) => prev.service.id === next.service.id
);
