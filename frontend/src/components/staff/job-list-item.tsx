'use client';

import Link from 'next/link';
import { JobStatusBadge } from './job-status-badge';
import { formatDate } from '@/lib/utils';
import type { StaffJob } from '@/types/staff';
import { MapPin, Clock, Calendar, ChevronRight } from 'lucide-react';

interface JobListItemProps {
  job: StaffJob;
  showDate?: boolean;
}

export function JobListItem({ job, showDate = false }: JobListItemProps) {
  return (
    <Link
      href={`/staff/jobs/${job.id}`}
      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
    >
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-medium">#{job.order_number}</span>
          <JobStatusBadge status={job.status} />
        </div>
        <p className="text-sm">{job.service_name}</p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          {showDate && (
            <span className="flex items-center gap-1 font-medium text-foreground">
              <Calendar className="h-3 w-3" />
              {formatDate(job.scheduled_date)}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {job.scheduled_time_slot}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {job.customer_name}
          </span>
        </div>
      </div>
      <ChevronRight className="h-5 w-5 text-muted-foreground" />
    </Link>
  );
}
