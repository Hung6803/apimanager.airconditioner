'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { staffApi, staffQueryKeys } from '@/lib/api/staff';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import { LEAVE_TYPE_LABELS, type LeaveType } from '@/types/staff';
import { format, differenceInDays, parseISO } from 'date-fns';

const leaveSchema = z.object({
  type: z.enum(['annual', 'sick', 'personal']),
  start_date: z.string().min(1, 'Vui lòng chọn ngày bắt đầu'),
  end_date: z.string().min(1, 'Vui lòng chọn ngày kết thúc'),
  reason: z.string().min(10, 'Lý do phải có ít nhất 10 ký tự'),
}).refine((data) => {
  if (data.start_date && data.end_date) {
    return new Date(data.end_date) >= new Date(data.start_date);
  }
  return true;
}, {
  message: 'Ngày kết thúc phải sau ngày bắt đầu',
  path: ['end_date'],
});

type LeaveFormData = z.infer<typeof leaveSchema>;

export default function NewLeavePage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<LeaveFormData>({
    resolver: zodResolver(leaveSchema),
    defaultValues: {
      type: undefined,
      start_date: '',
      end_date: '',
      reason: '',
    },
  });

  const watchDates = form.watch(['start_date', 'end_date']);
  const dayCount =
    watchDates[0] && watchDates[1]
      ? differenceInDays(parseISO(watchDates[1]), parseISO(watchDates[0])) + 1
      : 0;

  const createLeave = useMutation({
    mutationFn: staffApi.createLeaveRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffQueryKeys.leaveRequests() });
      toast.success('Đã gửi đơn nghỉ phép');
      router.push('/staff/leave');
    },
    onError: () => {
      toast.error('Không thể gửi đơn nghỉ phép');
    },
  });

  const handleSubmit = form.handleSubmit((data) => {
    createLeave.mutate(data);
  });

  const today = format(new Date(), 'yyyy-MM-dd');

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">Tạo đơn nghỉ phép</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Thông tin nghỉ phép</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Leave type */}
            <div className="space-y-2">
              <Label>Loại nghỉ *</Label>
              <Select
                onValueChange={(value) =>
                  form.setValue('type', value as LeaveType)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn loại nghỉ" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(LEAVE_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.type && (
                <p className="text-sm text-destructive">
                  Vui lòng chọn loại nghỉ
                </p>
              )}
            </div>

            {/* Date range */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Từ ngày *</Label>
                <Input
                  id="start_date"
                  type="date"
                  min={today}
                  {...form.register('start_date')}
                />
                {form.formState.errors.start_date && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.start_date.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">Đến ngày *</Label>
                <Input
                  id="end_date"
                  type="date"
                  min={watchDates[0] || today}
                  {...form.register('end_date')}
                />
                {form.formState.errors.end_date && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.end_date.message}
                  </p>
                )}
              </div>
            </div>

            {dayCount > 0 && (
              <p className="text-sm text-muted-foreground">
                Tổng số ngày nghỉ: <strong>{dayCount} ngày</strong>
              </p>
            )}

            {/* Reason */}
            <div className="space-y-2">
              <Label htmlFor="reason">Lý do *</Label>
              <Textarea
                id="reason"
                rows={4}
                placeholder="Nhập lý do nghỉ phép..."
                {...form.register('reason')}
              />
              {form.formState.errors.reason && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.reason.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Button
          type="submit"
          className="w-full mt-4"
          disabled={createLeave.isPending}
        >
          {createLeave.isPending ? 'Đang gửi...' : 'Gửi đơn'}
        </Button>
      </form>
    </div>
  );
}
