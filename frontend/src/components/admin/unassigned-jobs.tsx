'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { AdminJob } from '@/types/admin';
import { MapPin } from 'lucide-react';

interface UnassignedJobsProps {
  jobs?: AdminJob[];
  selectedJob: string | number | null;
  onSelectJob: (jobId: string | number) => void;
}

export function UnassignedJobs({
  jobs,
  selectedJob,
  onSelectJob,
}: UnassignedJobsProps) {
  if (!jobs || jobs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Chưa phân công</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">
            Tất cả công việc đã được phân công
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          Chưa phân công ({jobs.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 max-h-[300px] overflow-y-auto">
        {jobs.map((job) => (
          <button
            key={job.id}
            onClick={() => onSelectJob(job.id)}
            className={cn(
              'w-full text-left p-3 border rounded-lg transition-colors',
              selectedJob === job.id
                ? 'border-primary bg-primary/5'
                : 'hover:bg-accent'
            )}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium">#{job.order_number}</span>
              <Badge variant="outline" className="text-xs">
                {job.scheduled_time_slot}
              </Badge>
            </div>
            <p className="text-sm">{job.service_name}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
              <MapPin className="h-3 w-3" />
              <span className="truncate">{job.customer_name}</span>
            </div>
          </button>
        ))}
      </CardContent>
    </Card>
  );
}
