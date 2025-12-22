'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi, adminQueryKeys } from '@/lib/api/admin';
import { SummaryCard } from '@/components/admin/summary-card';
import { OrdersTable } from '@/components/admin/orders-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { CalendarIcon, Download } from 'lucide-react';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { vi } from 'date-fns/locale';
import { formatCurrency, cn } from '@/lib/utils';
import type { DateRange } from 'react-day-picker';

export default function FinanceReportsPage() {
  const [dateRange, setDateRange] = useState<DateRange>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });

  const startDate = dateRange.from ? format(dateRange.from, 'yyyy-MM-dd') : '';
  const endDate = dateRange.to ? format(dateRange.to, 'yyyy-MM-dd') : '';

  // Get financial summary
  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: adminQueryKeys.financeSummary({ start_date: startDate, end_date: endDate }),
    queryFn: () => adminApi.getFinancialSummary({ start_date: startDate, end_date: endDate }),
    enabled: !!startDate && !!endDate,
  });

  // Get orders for the period - convert to year/month for backend
  const orderParams = startDate ? {
    year: new Date(startDate).getFullYear(),
    month: new Date(startDate).getMonth() + 1,
  } : undefined;

  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: adminQueryKeys.financeOrders(orderParams!),
    queryFn: () => adminApi.getFinanceOrders(orderParams!),
    enabled: !!orderParams,
  });

  const handleQuickSelect = (months: number) => {
    const start = startOfMonth(subMonths(new Date(), months));
    const end = months === 0 ? endOfMonth(new Date()) : endOfMonth(subMonths(new Date(), months));
    setDateRange({ from: start, to: end });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Báo cáo tài chính</h1>
          <p className="text-muted-foreground">
            Thống kê doanh thu và chi phí
          </p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Xuất báo cáo
        </Button>
      </div>

      {/* Date Range Selector */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickSelect(0)}
              >
                Tháng này
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickSelect(1)}
              >
                Tháng trước
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickSelect(2)}
              >
                2 tháng trước
              </Button>
            </div>

            <div className="flex-1" />

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'justify-start text-left font-normal',
                    !dateRange && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, 'dd/MM/yyyy', { locale: vi })} -{' '}
                        {format(dateRange.to, 'dd/MM/yyyy', { locale: vi })}
                      </>
                    ) : (
                      format(dateRange.from, 'dd/MM/yyyy', { locale: vi })
                    )
                  ) : (
                    <span>Chọn khoảng thời gian</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange?.from}
                  selected={dateRange}
                  onSelect={(range) => range && setDateRange(range)}
                  numberOfMonths={2}
                  locale={vi}
                />
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      {summaryLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : summary ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            label="Tổng doanh thu"
            value={formatCurrency(summary.total_revenue)}
            change={summary.revenue_change}
          />
          <SummaryCard
            label="Đơn hoàn thành"
            value={summary.completed_orders}
            change={summary.orders_change}
          />
          <SummaryCard
            label="Doanh thu trung bình"
            value={formatCurrency(summary.average_order_value)}
          />
          <SummaryCard
            label="Dịch vụ phổ biến nhất"
            value={summary.top_service || 'N/A'}
          />
        </div>
      ) : null}

      {/* Revenue by Service Chart - Placeholder */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Doanh thu theo dịch vụ</CardTitle>
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-64" />
            ) : summary?.revenue_by_service ? (
              <div className="space-y-4">
                {summary.revenue_by_service.map((item) => (
                  <div key={item.service_name} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{item.service_name}</span>
                      <span className="font-medium">
                        {formatCurrency(item.revenue)}
                      </span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary"
                        style={{
                          width: `${(item.revenue / summary.total_revenue) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                Không có dữ liệu
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Thống kê theo ngày</CardTitle>
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-64" />
            ) : summary?.daily_stats ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {summary.daily_stats.map((stat) => (
                  <div
                    key={stat.date}
                    className="flex items-center justify-between p-2 border rounded"
                  >
                    <span className="text-sm">
                      {format(new Date(stat.date), 'dd/MM', { locale: vi })}
                    </span>
                    <div className="text-right">
                      <p className="font-medium text-green-600">
                        {formatCurrency(stat.revenue)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {stat.orders} đơn
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                Không có dữ liệu
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Chi tiết đơn hàng</CardTitle>
        </CardHeader>
        <CardContent>
          {ordersLoading ? (
            <Skeleton className="h-64" />
          ) : (
            <OrdersTable orders={ordersData?.items || []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
