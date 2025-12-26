'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { staffApi, staffQueryKeys } from '@/lib/api/staff';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

const transferSchema = z.object({
  target_staff_id: z.string().min(1, 'Vui lòng chọn nhân viên'),
  reason: z.string().min(10, 'Lý do phải có ít nhất 10 ký tự'),
});

type TransferFormData = z.infer<typeof transferSchema>;

interface TransferJobFormProps {
  jobId: string | number;
  onSuccess?: () => void;
}

export function TransferJobForm({ jobId, onSuccess }: TransferJobFormProps) {
  const queryClient = useQueryClient();

  // Fetch eligible staff members (filtered by skills and availability)
  const { data: otherStaff = [], isLoading: staffLoading } = useQuery({
    queryKey: staffQueryKeys.otherStaff(jobId),
    queryFn: async () => staffApi.getOtherStaff(jobId),
  });

  const form = useForm<TransferFormData>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      target_staff_id: '',
      reason: '',
    },
  });

  const transferJob = useMutation({
    mutationFn: (data: TransferFormData) =>
      staffApi.transferJob(jobId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffQueryKeys.all });
      toast.success('Đã gửi yêu cầu chuyển việc');
      onSuccess?.();
    },
    onError: () => {
      toast.error('Không thể gửi yêu cầu chuyển việc');
    },
  });

  const handleSubmit = form.handleSubmit((data) => {
    transferJob.mutate(data);
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold">Yêu cầu chuyển việc</h2>

      {/* Target staff selection */}
      <div className="space-y-2">
        <Label>Chuyển cho nhân viên *</Label>
        {staffLoading ? (
          <Skeleton className="h-10 w-full" />
        ) : otherStaff.length > 0 ? (
          <Select
            value={form.watch('target_staff_id')}
            onValueChange={(value) => form.setValue('target_staff_id', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Chọn nhân viên..." />
            </SelectTrigger>
            <SelectContent>
              {otherStaff.map((staff) => (
                <SelectItem key={staff.id} value={staff.id}>
                  {staff.name} {staff.employee_code && `(${staff.employee_code})`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <p className="text-sm text-muted-foreground border rounded-md p-3">
            Không có nhân viên phù hợp (đủ kỹ năng và còn trống lịch)
          </p>
        )}
        {form.formState.errors.target_staff_id && (
          <p className="text-sm text-destructive">
            {form.formState.errors.target_staff_id.message}
          </p>
        )}
      </div>

      {/* Reason */}
      <div className="space-y-2">
        <Label htmlFor="reason">Lý do chuyển việc *</Label>
        <Textarea
          id="reason"
          {...form.register('reason')}
          placeholder="Nhập lý do bạn muốn chuyển công việc này..."
          rows={4}
        />
        {form.formState.errors.reason && (
          <p className="text-sm text-destructive">
            {form.formState.errors.reason.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={transferJob.isPending || otherStaff.length === 0}
      >
        {transferJob.isPending ? 'Đang gửi...' : 'Gửi yêu cầu'}
      </Button>
    </form>
  );
}
