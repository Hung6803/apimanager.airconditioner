'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi, adminQueryKeys } from '@/lib/api/admin';
import { UnassignedJobs } from '@/components/admin/unassigned-jobs';
import { StaffSuggestions } from '@/components/admin/staff-suggestions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Wand2, Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { toast } from 'sonner';

export default function SchedulingPage() {
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedJob, setSelectedJob] = useState<string | number | null>(null);

  const dateStr = format(selectedDate, 'yyyy-MM-dd');

  // Get jobs for selected date
  const { data: jobsData, isLoading: jobsLoading } = useQuery({
    queryKey: adminQueryKeys.jobs({ date: dateStr, status: 'pending' }),
    queryFn: () => adminApi.getJobs({ date: dateStr, status: 'pending' }),
  });

  // Get staff suggestions when a job is selected
  const { data: suggestions, isLoading: suggestionsLoading } = useQuery({
    queryKey: adminQueryKeys.suggestions(Number(selectedJob)),
    queryFn: () => adminApi.getStaffSuggestions(Number(selectedJob)),
    enabled: !!selectedJob,
  });

  // Assign job mutation
  const assignMutation = useMutation({
    mutationFn: ({ jobId, staffId }: { jobId: number; staffId: number }) =>
      adminApi.assignJob(jobId, staffId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.jobs() });
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.stats() });
      setSelectedJob(null);
      toast.success('Phân công thành công');
    },
    onError: () => {
      toast.error('Không thể phân công');
    },
  });

  // Auto-assign mutation
  const autoAssignMutation = useMutation({
    mutationFn: () => adminApi.autoAssign(dateStr),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.jobs() });
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.stats() });
      toast.success(`Tự động phân công ${data.assigned_count} công việc`);
    },
    onError: () => {
      toast.error('Không thể tự động phân công');
    },
  });

  const handleAssign = (staffId: number) => {
    if (selectedJob) {
      assignMutation.mutate({ jobId: Number(selectedJob), staffId });
    }
  };

  const unassignedJobs = jobsData?.items.filter((job) => !job.assigned_staff);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Lịch trình phân công</h1>
          <p className="text-muted-foreground">
            Quản lý và phân công công việc cho nhân viên
          </p>
        </div>
        <Button
          onClick={() => autoAssignMutation.mutate()}
          disabled={autoAssignMutation.isPending || !unassignedJobs?.length}
        >
          <Wand2 className="h-4 w-4 mr-2" />
          Tự động phân công
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr_300px]">
        {/* Calendar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" />
              Chọn ngày
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                if (date) {
                  setSelectedDate(date);
                  setSelectedJob(null);
                }
              }}
              locale={vi}
              className="rounded-md border"
            />
            <div className="mt-4 text-center">
              <Badge variant="outline" className="text-sm">
                {format(selectedDate, 'EEEE, dd/MM/yyyy', { locale: vi })}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Unassigned Jobs */}
        {jobsLoading ? (
          <Skeleton className="h-96" />
        ) : (
          <UnassignedJobs
            jobs={unassignedJobs}
            selectedJob={selectedJob}
            onSelectJob={setSelectedJob}
          />
        )}

        {/* Staff Suggestions */}
        {suggestionsLoading ? (
          <Skeleton className="h-96" />
        ) : (
          <StaffSuggestions
            suggestions={suggestions || []}
            onAssign={handleAssign}
            isLoading={assignMutation.isPending}
          />
        )}
      </div>

      {/* Assigned Jobs for the day */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Công việc đã phân công ({jobsData?.items.filter((j) => j.assigned_staff).length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {jobsLoading ? (
            <Skeleton className="h-32" />
          ) : (
            <div className="space-y-2">
              {jobsData?.items
                .filter((job) => job.assigned_staff)
                .map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">#{job.id} - {job.service_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {job.customer_name}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge>{job.assigned_staff}</Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {job.scheduled_time_slot}
                      </p>
                    </div>
                  </div>
                ))}
              {!jobsData?.items.filter((j) => j.assigned_staff).length && (
                <p className="text-muted-foreground text-center py-8">
                  Chưa có công việc nào được phân công
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
