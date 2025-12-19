'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { staffApi, staffQueryKeys } from '@/lib/api/staff';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const transferSchema = z.object({
  reason: z.string().min(10, 'Lý do phải có ít nhất 10 ký tự'),
});

type TransferFormData = z.infer<typeof transferSchema>;

interface TransferJobFormProps {
  jobId: string | number;
  onSuccess?: () => void;
}

export function TransferJobForm({ jobId, onSuccess }: TransferJobFormProps) {
  const queryClient = useQueryClient();

  const form = useForm<TransferFormData>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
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
        disabled={transferJob.isPending}
      >
        {transferJob.isPending ? 'Đang gửi...' : 'Gửi yêu cầu'}
      </Button>
    </form>
  );
}
