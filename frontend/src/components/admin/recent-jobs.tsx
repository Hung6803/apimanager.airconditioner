'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { AdminJob, AdminJobStatus } from '@/types/admin';
import { ADMIN_JOB_STATUS_LABELS, ADMIN_JOB_STATUS_COLORS } from '@/types/admin';
import { ChevronRight } from 'lucide-react';

interface RecentJobsProps {
  jobs: AdminJob[];
}

export function RecentJobs({ jobs }: RecentJobsProps) {
  const recentJobs = jobs.slice(0, 5);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Công việc gần đây</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/jobs">
            Xem tất cả
            <ChevronRight className="h-4 w-4 ml-1" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {recentJobs.length > 0 ? (
          <div className="space-y-3">
            {recentJobs.map((job) => (
              <Link
                key={job.id}
                href={`/admin/jobs/${job.id}`}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">#{job.id}</span>
                    <Badge
                      variant="secondary"
                      className={cn(ADMIN_JOB_STATUS_COLORS[job.status as AdminJobStatus])}
                    >
                      {ADMIN_JOB_STATUS_LABELS[job.status as AdminJobStatus]}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {job.service_name} - {job.customer_name}
                  </p>
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  <p>{job.scheduled_time_slot}</p>
                  {job.assigned_staff ? (
                    <p className="text-primary">{job.assigned_staff}</p>
                  ) : (
                    <p className="text-orange-500">Chưa phân công</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">
            Không có công việc nào
          </p>
        )}
      </CardContent>
    </Card>
  );
}
