'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { staffApi, staffQueryKeys } from '@/lib/api/staff';
import { JobListItem } from '@/components/staff/job-list-item';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  format,
  addDays,
  subDays,
  addWeeks,
  subWeeks,
  startOfWeek,
  endOfWeek,
} from 'date-fns';
import { vi } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, CalendarDays, List } from 'lucide-react';

type ViewMode = 'day' | 'week';

export default function JobsPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('week');

  // Calculate date range based on view mode
  const dateParams = useMemo(() => {
    if (viewMode === 'day') {
      return { date: format(selectedDate, 'yyyy-MM-dd') };
    }
    // Week view - Monday to Sunday
    const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
    return {
      date_from: format(weekStart, 'yyyy-MM-dd'),
      date_to: format(weekEnd, 'yyyy-MM-dd'),
    };
  }, [selectedDate, viewMode]);

  const { data: jobs, isLoading } = useQuery({
    queryKey: staffQueryKeys.jobs(dateParams),
    queryFn: () => staffApi.getJobs(dateParams),
  });

  const groupedByStatus = {
    pending: jobs?.filter((j) => j.status === 'assigned') || [],
    active: jobs?.filter((j) => ['accepted', 'in_progress'].includes(j.status)) || [],
    completed: jobs?.filter((j) => j.status === 'completed') || [],
  };

  // Navigation functions
  const goToPrevious = () => {
    if (viewMode === 'day') {
      setSelectedDate(subDays(selectedDate, 1));
    } else {
      setSelectedDate(subWeeks(selectedDate, 1));
    }
  };

  const goToNext = () => {
    if (viewMode === 'day') {
      setSelectedDate(addDays(selectedDate, 1));
    } else {
      setSelectedDate(addWeeks(selectedDate, 1));
    }
  };

  const goToToday = () => setSelectedDate(new Date());

  // Format display text based on view mode
  const getDateDisplayText = () => {
    if (viewMode === 'day') {
      return format(selectedDate, 'EEEE, dd/MM', { locale: vi });
    }
    const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
    return `${format(weekStart, 'dd/MM')} - ${format(weekEnd, 'dd/MM')}`;
  };

  return (
    <div className="space-y-4">
      {/* Header with date navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-xl font-bold">Công việc</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={goToPrevious}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="min-w-[160px]"
            onClick={goToToday}
          >
            {getDateDisplayText()}
          </Button>
          <Button variant="outline" size="icon" onClick={goToNext}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'day' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('day')}
            title="Xem theo ngày"
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'week' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('week')}
            title="Xem theo tuần"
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
                  <JobListItem key={job.id} job={job} showDate={viewMode === 'week'} />
                ))
              ) : (
                <EmptyState message="Không có công việc chờ nhận" />
              )}
            </TabsContent>

            <TabsContent value="active" className="space-y-3 mt-4">
              {groupedByStatus.active.length > 0 ? (
                groupedByStatus.active.map((job) => (
                  <JobListItem key={job.id} job={job} showDate={viewMode === 'week'} />
                ))
              ) : (
                <EmptyState message="Không có công việc đang thực hiện" />
              )}
            </TabsContent>

            <TabsContent value="completed" className="space-y-3 mt-4">
              {groupedByStatus.completed.length > 0 ? (
                groupedByStatus.completed.map((job) => (
                  <JobListItem key={job.id} job={job} showDate={viewMode === 'week'} />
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
