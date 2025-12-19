'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { staffApi, staffQueryKeys } from '@/lib/api/staff';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, formatDate } from '@/lib/utils';
import { format, subMonths } from 'date-fns';
import { vi } from 'date-fns/locale';
import { TrendingUp, Briefcase, Gift, MinusCircle } from 'lucide-react';

export default function SalaryPage() {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  });

  const { data: salary, isLoading } = useQuery({
    queryKey: staffQueryKeys.salary(selectedMonth.year, selectedMonth.month),
    queryFn: () => staffApi.getSalary(selectedMonth.year, selectedMonth.month),
  });

  // Generate last 6 months for selector
  const monthOptions = Array.from({ length: 6 }, (_, i) => {
    const date = subMonths(new Date(), i);
    return {
      label: format(date, 'MMMM yyyy', { locale: vi }),
      year: date.getFullYear(),
      month: date.getMonth() + 1,
    };
  });

  return (
    <div className="space-y-6">
      {/* Header with month selector */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-xl font-bold">Lương</h1>
        <Select
          value={`${selectedMonth.year}-${selectedMonth.month}`}
          onValueChange={(v) => {
            const [year, month] = v.split('-').map(Number);
            setSelectedMonth({ year, month });
          }}
        >
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {monthOptions.map((opt) => (
              <SelectItem
                key={`${opt.year}-${opt.month}`}
                value={`${opt.year}-${opt.month}`}
              >
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-48" />
          <Skeleton className="h-64" />
        </div>
      ) : salary ? (
        <>
          {/* Total earnings card */}
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="p-6">
              <p className="text-sm opacity-80">Tổng thu nhập</p>
              <p className="text-3xl font-bold mt-1">
                {formatCurrency(salary.total)}
              </p>
              <p className="text-sm opacity-80 mt-2">
                {salary.jobs_completed} công việc hoàn thành
              </p>
            </CardContent>
          </Card>

          {/* Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Chi tiết thu nhập</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <span>Lương cơ bản</span>
                </div>
                <span className="font-medium">{formatCurrency(salary.base)}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span>Hoa hồng ({salary.jobs_completed} việc)</span>
                </div>
                <span className="font-medium text-green-600">
                  +{formatCurrency(salary.commission)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Gift className="h-4 w-4 text-muted-foreground" />
                  <span>Thưởng</span>
                </div>
                <span className="font-medium text-green-600">
                  +{formatCurrency(salary.bonus)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MinusCircle className="h-4 w-4 text-muted-foreground" />
                  <span>Khấu trừ</span>
                </div>
                <span className="font-medium text-red-500">
                  -{formatCurrency(salary.deductions)}
                </span>
              </div>

              <hr />

              <div className="flex items-center justify-between font-semibold">
                <span>Tổng cộng</span>
                <span>{formatCurrency(salary.total)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Completed jobs list */}
          {salary.jobs && salary.jobs.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Công việc đã hoàn thành
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {salary.jobs.map((job) => (
                    <div
                      key={job.id}
                      className="flex items-center justify-between text-sm py-2 border-b last:border-0"
                    >
                      <div>
                        <p className="font-medium">{job.service_name}</p>
                        <p className="text-muted-foreground text-xs">
                          {formatDate(job.completed_date)}
                        </p>
                      </div>
                      <span className="text-green-600 font-medium">
                        +{formatCurrency(job.commission)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground">
            Không có dữ liệu lương cho tháng này
          </CardContent>
        </Card>
      )}
    </div>
  );
}
