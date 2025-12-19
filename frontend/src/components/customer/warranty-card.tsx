'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Warranty } from '@/types/customer';
import { formatDate } from '@/lib/utils';
import { Shield, AlertTriangle } from 'lucide-react';

interface WarrantyCardProps {
  warranty: Warranty;
}

export function WarrantyCard({ warranty }: WarrantyCardProps) {
  const isExpiringSoon = warranty.is_valid && warranty.days_remaining <= 30;

  return (
    <Card className={warranty.is_valid ? '' : 'opacity-60'}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div
            className={`p-2 rounded-lg ${
              warranty.is_valid ? 'bg-green-100' : 'bg-gray-100'
            }`}
          >
            <Shield
              className={`h-5 w-5 ${
                warranty.is_valid ? 'text-green-600' : 'text-gray-400'
              }`}
            />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold">{warranty.product_name}</h3>
              {warranty.is_valid ? (
                isExpiringSoon ? (
                  <Badge variant="outline" className="text-orange-600 border-orange-300">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Sắp hết hạn
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-green-600 border-green-300">
                    Còn hiệu lực
                  </Badge>
                )
              ) : (
                <Badge variant="secondary">Hết hạn</Badge>
              )}
            </div>
            {warranty.product_model && (
              <p className="text-sm text-muted-foreground">
                Model: {warranty.product_model}
              </p>
            )}
            <div className="flex items-center gap-4 mt-2 text-sm">
              <span className="text-muted-foreground">
                Từ: {formatDate(warranty.start_date)}
              </span>
              <span className="text-muted-foreground">
                Đến: {formatDate(warranty.end_date)}
              </span>
            </div>
            {warranty.is_valid && (
              <p className="text-sm text-primary mt-1">
                Còn {warranty.days_remaining} ngày
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
