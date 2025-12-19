'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { AlertTriangle, Info, AlertCircle, ChevronRight } from 'lucide-react';
import type { AdminAlert } from '@/types/admin';

interface AlertsListProps {
  alerts: AdminAlert[];
}

const alertIcons = {
  warning: AlertTriangle,
  info: Info,
  error: AlertCircle,
};

const alertColors = {
  warning: 'text-orange-600 bg-orange-50',
  info: 'text-blue-600 bg-blue-50',
  error: 'text-red-600 bg-red-50',
};

export function AlertsList({ alerts }: AlertsListProps) {
  if (!alerts || alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Thông báo</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">
            Không có thông báo mới
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Thông báo ({alerts.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {alerts.map((alert, index) => {
          const Icon = alertIcons[alert.type];
          return (
            <div
              key={index}
              className={cn(
                'flex items-center justify-between p-3 rounded-lg',
                alertColors[alert.type]
              )}
            >
              <div className="flex items-center gap-3">
                <Icon className="h-5 w-5" />
                <span className="text-sm font-medium">{alert.message}</span>
              </div>
              {alert.action && (
                <Button variant="ghost" size="sm" asChild>
                  <Link href={alert.action}>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
