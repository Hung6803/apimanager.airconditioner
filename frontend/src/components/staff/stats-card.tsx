'use client';

import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  label: string;
  value: string | number;
  className?: string;
  valueClassName?: string;
}

export function StatsCard({ label, value, className, valueClassName }: StatsCardProps) {
  return (
    <Card className={cn('text-center', className)}>
      <CardContent className="p-4">
        <p className={cn('text-2xl font-bold', valueClassName)}>{value}</p>
        <p className="text-xs text-muted-foreground mt-1">{label}</p>
      </CardContent>
    </Card>
  );
}
