'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { staffApi, staffQueryKeys } from '@/lib/api/staff';
import { JobListItem } from '@/components/staff/job-list-item';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { format, addDays, subDays } from 'date-fns';
import { vi } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, CalendarDays, List } from 'lucide-react';

export default function JobsPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [view, setView] = useState<'list' | 'calendar'>('list');

  const { data: jobs, isLoading } = useQuery({
    queryKey: staffQueryKeys.jobs({ date: format(selectedDate, 'yyyy-MM-dd') }),
    queryFn: () => staffApi.getJobs({ date: format(selectedDate, 'yyyy-MM-dd') }),
  });

  const groupedByStatus = {
    pending: jobs?.filter((j) => j.status === 'assigned') || [],
    active: jobs?.filter((j) => ['accepted', 'in_progress'].includes(j.status)) || [],
    completed: jobs?.filter((j) => j.status === 'completed') || [],
  };

  const goToPreviousDay = () => setSelectedDate(subDays(selectedDate, 1));
  const goToNextDay = () => setSelectedDate(addDays(selectedDate, 1));
  const goToToday = () => setSelectedDate(new Date());

  return (
    <div className="space-y-4">
      {/* Header with date navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-xl font-bold">Công việc</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={goToPreviousDay}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="min-w-[160px]"
            onClick={goToToday}
          >
            {format(selectedDate, 'EEEE, dd/MM', { locale: vi })}
          </Button>
          <Button variant="outline" size="icon" onClick={goToNextDay}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant={view === 'list' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setView('list')}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant={view === 'calendar' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setView('calendar')}
          >
            <CalendarDays className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Jobs tabs */}
      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="pending">
            Chờ nhận ({groupedByStatus.pending.length})
          </TabsTrigger>
          <TabsTrigger value="active">
            Đang làm ({groupedByStatus.active.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Hoàn thành ({groupedByStatus.completed.length})
          </TabsTrigger>
        </TabsList>

        {isLoading ? (
          <div className="space-y-3 mt-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        ) : (
          <>
            <TabsContent value="pending" className="space-y-3 mt-4">
              {groupedByStatus.pending.length > 0 ? (
                groupedByStatus.pending.map((job) => (
                  <JobListItem key={job.id} job={job} />
                ))
              ) : (
                <EmptyState message="Không có công việc chờ nhận" />
              )}
            </TabsContent>

            <TabsContent value="active" className="space-y-3 mt-4">
              {groupedByStatus.active.length > 0 ? (
                groupedByStatus.active.map((job) => (
                  <JobListItem key={job.id} job={job} />
                ))
              ) : (
                <EmptyState message="Không có công việc đang thực hiện" />
              )}
            </TabsContent>

            <TabsContent value="completed" className="space-y-3 mt-4">
              {groupedByStatus.completed.length > 0 ? (
                groupedByStatus.completed.map((job) => (
                  <JobListItem key={job.id} job={job} />
                ))
              ) : (
                <EmptyState message="Chưa có công việc hoàn thành" />
              )}
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <p className="text-muted-foreground text-center py-8 border rounded-lg">
      {message}
    </p>
  );
}
