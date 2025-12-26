'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { User, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';

import { adminApi, adminQueryKeys } from '@/lib/api/admin';
import type { AdminOrder, CreateJobInput, StaffSuggestion } from '@/types/admin';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatCurrency, formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

type HasJobFilter = 'all' | 'true' | 'false';

const TIME_SLOT_DEFAULTS: Record<string, string> = {
  morning: '08:00',
  afternoon: '13:00',
  evening: '18:00',
};

interface JobFormValues {
  scheduled_date: string;
  scheduled_time: string;
  assigned_staff_id: string;
  estimated_duration_mins: number;
  base_payment: number;
}

export default function AdminOrdersPage() {
  const [statusFilter, setStatusFilter] = useState<string>('pending');
  const [hasJobFilter, setHasJobFilter] = useState<HasJobFilter>('false');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const limit = 10;

  const { data, isLoading } = useQuery({
    queryKey: adminQueryKeys.orders({
      status: statusFilter !== 'all' ? statusFilter : undefined,
      has_job: hasJobFilter === 'all' ? undefined : hasJobFilter === 'true',
      search: search || undefined,
      page,
      limit,
    }),
    queryFn: () =>
      adminApi.getOrders({
        status: statusFilter !== 'all' ? statusFilter : undefined,
        has_job: hasJobFilter === 'all' ? undefined : hasJobFilter === 'true',
        search: search || undefined,
        page,
        limit,
      }),
  });

  const totalPages = data ? Math.ceil((data.total || 0) / limit) : 1;

  const handleOpenCreateJob = (order: AdminOrder) => {
    setSelectedOrder(order);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Đơn hàng chờ xử lý</h1>
        <p className="text-muted-foreground">Tạo công việc từ đơn hàng khách hàng gửi lên.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Bộ lọc</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row">
          <Input
            placeholder="Tìm theo mã đơn, khách hàng, số điện thoại..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="sm:w-48">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả</SelectItem>
              <SelectItem value="pending">Chờ xử lý</SelectItem>
              <SelectItem value="confirmed">Đã xác nhận</SelectItem>
              <SelectItem value="scheduled">Đã lên lịch</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={hasJobFilter}
            onValueChange={(value: HasJobFilter) => {
              setHasJobFilter(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="sm:w-48">
              <SelectValue placeholder="Trạng thái công việc" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả</SelectItem>
              <SelectItem value="false">Chưa tạo công việc</SelectItem>
              <SelectItem value="true">Đã có công việc</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {isLoading ? (
        <Skeleton className="h-72" />
      ) : !data?.items.length ? (
        <div className="text-center py-16 text-muted-foreground border rounded-lg bg-white">
          Không có đơn hàng phù hợp
        </div>
      ) : (
        <div className="space-y-4">
          <div className="border rounded-lg overflow-hidden bg-white">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã đơn</TableHead>
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Ngày mong muốn</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Tổng tiền</TableHead>
                  <TableHead className="w-40">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      #{order.order_number || order.id}
                      <p className="text-xs text-muted-foreground">
                        Tạo lúc {formatDate(order.created_at)}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p>{order.customer_name}</p>
                        <p className="text-xs text-muted-foreground">{order.customer_phone}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p>{order.preferred_date ? formatDate(order.preferred_date) : 'Chưa có'}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.preferred_time_slot || '---'}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{order.status}</Badge>
                    </TableCell>
                    <TableCell>{formatCurrency(order.total)}</TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant={order.has_job ? 'outline' : 'default'}
                        disabled={order.has_job}
                        onClick={() => handleOpenCreateJob(order)}
                      >
                        {order.has_job ? 'Đã tạo công việc' : 'Tạo công việc'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Hiển thị {(page - 1) * limit + 1} -{' '}
              {Math.min(page * limit, data.total || 0)} / {data.total || 0} đơn hàng
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={page === 1}
              >
                Trước
              </Button>
              <span className="text-sm">
                Trang {page}/{totalPages || 1}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((prev) => Math.min(totalPages || 1, prev + 1))}
                disabled={page === totalPages}
              >
                Sau
              </Button>
            </div>
          </div>
        </div>
      )}

      <CreateJobDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setSelectedOrder(null);
        }}
        order={selectedOrder}
      />
    </div>
  );
}

function CreateJobDialog({
  open,
  onOpenChange,
  order,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: AdminOrder | null;
}) {
  const queryClient = useQueryClient();
  const [selectedStaffId, setSelectedStaffId] = useState<string>('');

  const defaultDate = useMemo(
    () => order?.preferred_date || format(new Date(), 'yyyy-MM-dd'),
    [order?.preferred_date]
  );
  const defaultTime = useMemo(() => {
    if (!order?.preferred_time_slot) return '08:00';
    return TIME_SLOT_DEFAULTS[order.preferred_time_slot] || '08:00';
  }, [order?.preferred_time_slot]);

  const form = useForm<JobFormValues>({
    defaultValues: {
      scheduled_date: defaultDate,
      scheduled_time: defaultTime,
      assigned_staff_id: '',
      estimated_duration_mins: 60,
      base_payment: order?.total ?? 0,
    },
  });

  // Watch scheduled_date to refetch suggestions when it changes
  const scheduledDate = form.watch('scheduled_date');

  // Fetch staff suggestions based on order details and selected date
  // Uses skill_names from Service.skills M2M for accurate staff matching
  const { data: suggestions, isLoading: suggestionsLoading, refetch: refetchSuggestions } = useQuery({
    queryKey: ['staffSuggestions', order?.id, scheduledDate, order?.skill_names, order?.district],
    queryFn: () => {
      if (!order) return [];
      return adminApi.getOrderSuggestions({
        target_date: scheduledDate,
        service_types: order.skill_names?.join(',') || '',  // Pass skill names for staff matching
        district: order.district || '',
      });
    },
    enabled: !!order && !!scheduledDate,
  });

  // Reset form when order changes
  useEffect(() => {
    form.reset({
      scheduled_date: defaultDate,
      scheduled_time: defaultTime,
      assigned_staff_id: '',
      estimated_duration_mins: 60,
      base_payment: order?.total ?? 0,
    });
    setSelectedStaffId('');
  }, [order, defaultDate, defaultTime, form]);

  // Handle staff selection
  const handleSelectStaff = useCallback((staffId: string) => {
    setSelectedStaffId(staffId);
    form.setValue('assigned_staff_id', staffId);
  }, [form]);

  const createJobMutation = useMutation({
    mutationFn: async (values: JobFormValues) => {
      if (!order) throw new Error('Không có đơn hàng');
      if (!values.assigned_staff_id) throw new Error('Vui lòng chọn nhân viên');
      const payload: CreateJobInput = {
        order_id: order.id,
        scheduled_date: values.scheduled_date,
        scheduled_time: values.scheduled_time.length === 5 ? `${values.scheduled_time}:00` : values.scheduled_time,
        assigned_staff_id: values.assigned_staff_id,
        estimated_duration_mins: Number(values.estimated_duration_mins) || 60,
        base_payment: Number(values.base_payment) || 0,
      };
      return adminApi.createJob(payload);
    },
    onSuccess: (result) => {
      toast.success(result.message || 'Đã tạo công việc và phân công nhân viên');
      // Use partial keys to match all queries regardless of filter params
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'jobs'] });
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.stats() });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Không thể tạo công việc');
    },
  });

  const getStaffName = (s: StaffSuggestion) => s.name || s.staff_name || 'Nhân viên';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Tạo công việc từ đơn hàng</DialogTitle>
        </DialogHeader>

        {order ? (
          <div className="space-y-4 overflow-hidden flex flex-col flex-1">
            {/* Order info */}
            <div className="rounded-md border p-3 bg-muted/50 text-sm">
              <p className="font-medium">#{order.order_number || order.id}</p>
              <p>{order.customer_name} • {order.customer_phone}</p>
              <p className="text-muted-foreground">{order.address}</p>
              {order.service_types?.length > 0 && (
                <div className="flex gap-1 mt-2">
                  {order.service_types.map((type) => (
                    <Badge key={type} variant="outline" className="text-xs">{type}</Badge>
                  ))}
                </div>
              )}
            </div>

            <Form {...form}>
              <form className="space-y-4 flex flex-col flex-1 overflow-hidden" onSubmit={form.handleSubmit((values) => createJobMutation.mutate(values))}>
                {/* Date and time row */}
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="scheduled_date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ngày thực hiện</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="scheduled_time"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Giờ bắt đầu</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Staff selection - mandatory */}
                <FormField
                  control={form.control}
                  name="assigned_staff_id"
                  rules={{ required: 'Vui lòng chọn nhân viên phụ trách' }}
                  render={({ field }) => (
                    <FormItem className="flex-1 overflow-hidden flex flex-col">
                      <FormLabel className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Chọn nhân viên phụ trách <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <div className="flex-1 overflow-hidden">
                          {suggestionsLoading ? (
                            <div className="flex items-center justify-center py-8 text-muted-foreground">
                              <Loader2 className="h-5 w-5 animate-spin mr-2" />
                              Đang tải gợi ý nhân viên...
                            </div>
                          ) : !suggestions || suggestions.length === 0 ? (
                            <div className="text-center py-6 text-muted-foreground border rounded-lg">
                              <p>Không có nhân viên phù hợp</p>
                              <p className="text-xs mt-1">Thử chọn ngày khác hoặc kiểm tra lịch nhân viên</p>
                            </div>
                          ) : (
                            <ScrollArea className="h-[200px] border rounded-lg">
                              <div className="p-2 space-y-2">
                                {suggestions.map((suggestion) => {
                                  const isSelected = selectedStaffId === String(suggestion.staff_id);
                                  return (
                                    <div
                                      key={suggestion.staff_id}
                                      onClick={() => handleSelectStaff(String(suggestion.staff_id))}
                                      className={cn(
                                        "p-3 rounded-lg border cursor-pointer transition-all",
                                        isSelected
                                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                                          : "hover:border-muted-foreground/50 hover:bg-muted/50"
                                      )}
                                    >
                                      <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-2">
                                          {isSelected && <CheckCircle2 className="h-4 w-4 text-primary" />}
                                          <div>
                                            <p className="font-medium">{getStaffName(suggestion)}</p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                              <Badge variant={suggestion.score >= 80 ? 'default' : 'secondary'} className="text-xs">
                                                Điểm: {suggestion.score}
                                              </Badge>
                                              {suggestion.jobs_today !== undefined && (
                                                <span className="text-xs text-muted-foreground">
                                                  {suggestion.jobs_today} việc hôm nay
                                                </span>
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                      {/* Reasons */}
                                      {suggestion.reasons?.length > 0 && (
                                        <ul className="mt-2 text-xs text-green-600 space-y-0.5">
                                          {suggestion.reasons.slice(0, 2).map((reason, i) => (
                                            <li key={i}>+ {reason}</li>
                                          ))}
                                        </ul>
                                      )}
                                      {/* Warnings */}
                                      {suggestion.warnings?.length > 0 && (
                                        <ul className="mt-1 text-xs text-orange-500 space-y-0.5">
                                          {suggestion.warnings.slice(0, 2).map((warning, i) => (
                                            <li key={i} className="flex items-start gap-1">
                                              <AlertTriangle className="h-3 w-3 mt-0.5 shrink-0" />
                                              {warning}
                                            </li>
                                          ))}
                                        </ul>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </ScrollArea>
                          )}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Duration and payment row */}
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="estimated_duration_mins"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Thời lượng (phút)</FormLabel>
                        <FormControl>
                          <Input type="number" min={30} step={15} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="base_payment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tiền công (VND)</FormLabel>
                        <FormControl>
                          <Input type="number" min={0} step={50000} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <DialogFooter className="mt-auto pt-4">
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                    Hủy
                  </Button>
                  <Button
                    type="submit"
                    disabled={createJobMutation.isPending || !selectedStaffId}
                  >
                    {createJobMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Đang tạo...
                      </>
                    ) : (
                      'Tạo công việc'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">Chưa chọn đơn hàng nào.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
