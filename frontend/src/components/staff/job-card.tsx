'use client';

import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { JobStatusBadge } from './job-status-badge';
import { cn, formatDate } from '@/lib/utils';
import type { StaffJob } from '@/types/staff';
import { MapPin, Clock, User, ChevronRight } from 'lucide-react';

interface JobCardProps {
  job: StaffJob;
  variant?: 'default' | 'active';
}

export function JobCard({ job, variant = 'default' }: JobCardProps) {
  const isActive = variant === 'active';

  return (
    <Link href={`/staff/jobs/${job.id}`}>
      <Card
        className={cn(
          'transition-shadow hover:shadow-md cursor-pointer',
          isActive && 'border-primary border-2 bg-primary/5'
        )}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold">#{job.order_number}</span>
                <JobStatusBadge status={job.status} />
              </div>

              <p className="font-medium">{job.service_name}</p>

              <div className="space-y-1 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>{job.customer_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span className="line-clamp-1">{job.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>
                    {formatDate(job.scheduled_date)} - {job.scheduled_time_slot}
                  </span>
                </div>
              </div>
            </div>

            <ChevronRight className="h-5 w-5 text-muted-foreground mt-1" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
