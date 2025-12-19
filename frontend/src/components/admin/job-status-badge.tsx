'use client';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { AdminJobStatus } from '@/types/admin';
import { ADMIN_JOB_STATUS_LABELS, ADMIN_JOB_STATUS_COLORS } from '@/types/admin';

interface JobStatusBadgeProps {
  status: AdminJobStatus;
  className?: string;
}

export function AdminJobStatusBadge({ status, className }: JobStatusBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn(ADMIN_JOB_STATUS_COLORS[status], className)}
      role="status"
      aria-label={`Trạng thái: ${ADMIN_JOB_STATUS_LABELS[status]}`}
    >
      {ADMIN_JOB_STATUS_LABELS[status]}
    </Badge>
  );
}
