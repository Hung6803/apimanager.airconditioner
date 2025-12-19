'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, FileText, Users, BarChart3, ChevronRight } from 'lucide-react';

interface QuickActionsProps {
  unassignedCount: number;
  pendingLeavesCount: number;
}

export function QuickActions({ unassignedCount, pendingLeavesCount }: QuickActionsProps) {
  const actions = [
    {
      label: 'Phân công công việc',
      href: '/admin/scheduling',
      icon: <Calendar className="h-4 w-4" />,
      count: unassignedCount,
      alert: unassignedCount > 0,
    },
    {
      label: 'Duyệt đơn nghỉ phép',
      href: '/admin/leave',
      icon: <FileText className="h-4 w-4" />,
      count: pendingLeavesCount,
      alert: pendingLeavesCount > 0,
    },
    {
      label: 'Quản lý nhân viên',
      href: '/admin/staff',
      icon: <Users className="h-4 w-4" />,
    },
    {
      label: 'Báo cáo tài chính',
      href: '/admin/finance',
      icon: <BarChart3 className="h-4 w-4" />,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Thao tác nhanh</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2 sm:grid-cols-2">
        {actions.map((action) => (
          <Button
            key={action.href}
            variant={action.alert ? 'default' : 'outline'}
            className="w-full justify-between"
            asChild
          >
            <Link href={action.href}>
              <span className="flex items-center gap-2">
                {action.icon}
                {action.label}
                {action.count !== undefined && action.count > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {action.count}
                  </Badge>
                )}
              </span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
