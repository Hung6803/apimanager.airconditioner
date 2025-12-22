'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth/context';
import { staffApi, staffQueryKeys } from '@/lib/api/staff';
import { StatsCard } from '@/components/staff/stats-card';
import { JobCard } from '@/components/staff/job-card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

export default function StaffDashboard() {
  const { user } = useAuth();
  const today = format(new Date(), 'yyyy-MM-dd');

  const { data: jobs, isLoading: jobsLoading } = useQuery({
    queryKey: staffQueryKeys.jobs({ date: today }),
    queryFn: () => staffApi.getJobs({ date: today }),
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: staffQueryKeys.stats(),
    queryFn: staffApi.getStats,
  });

  const pendingJobs = jobs?.filter((j) => j.status === 'assigned') || [];
  const activeJob = jobs?.find((j) => j.status === 'in_progress');

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold">Xin chào!</h1>
        <p className="text-muted-foreground">
          {format(new Date(), 'EEEE, dd/MM/yyyy', { locale: vi })}
        </p>
      </div>

      {/* Stats row */}
      {statsLoading ? (
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          <StatsCard label="Hôm nay" value={jobs?.length || 0} />
          <StatsCard label="Tháng này" value={stats?.jobs_completed_month || 0} />
          <StatsCard
            label="Thu nhập"
            value={formatCurrency(stats?.earnings_month || 0)}
            valueClassName="text-lg"
          />
        </div>
      )}

      {/* Active job highlight */}
      {activeJob && (
        <section>
          <h2 className="text-lg font-semibold mb-3">Đang thực hiện</h2>
          <JobCard job={activeJob} variant="active" />
        </section>
      )}

      {/* Pending jobs */}
      <section>
        <h2 className="text-lg font-semibold mb-3">
          Chờ nhận việc ({pendingJobs.length})
        </h2>
        {jobsLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        ) : pendingJobs.length > 0 ? (
          <div className="space-y-3">
            {pendingJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8 border rounded-lg">
            Không có công việc nào đang chờ
          </p>
        )}
      </section>
    </div>
  );
}
