'use client';

import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface SummaryCardProps {
  label: string;
  value: string | number;
  change?: number;
  className?: string;
}

export function SummaryCard({ label, value, change, className }: SummaryCardProps) {
  const hasChange = typeof change === 'number';
  const isPositive = hasChange && change >= 0;

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold mt-1">{value}</p>
        {hasChange && (
          <div
            className={cn(
              'flex items-center gap-1 text-sm mt-2',
              isPositive ? 'text-green-600' : 'text-red-600'
            )}
          >
            {isPositive ? (
              <TrendingUp className="h-4 w-4" />
            ) : (
              <TrendingDown className="h-4 w-4" />
            )}
            <span>{Math.abs(change)}%</span>
            <span className="text-muted-foreground">so với kỳ trước</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
