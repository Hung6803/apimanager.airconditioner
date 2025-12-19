'use client';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { JobStatus } from '@/types/staff';
import { JOB_STATUS_LABELS, JOB_STATUS_COLORS } from '@/types/staff';

interface JobStatusBadgeProps {
  status: JobStatus;
  className?: string;
}

export function JobStatusBadge({ status, className }: JobStatusBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn(JOB_STATUS_COLORS[status], className)}
      role="status"
      aria-label={`Trạng thái công việc: ${JOB_STATUS_LABELS[status]}`}
    >
      {JOB_STATUS_LABELS[status]}
    </Badge>
  );
}
