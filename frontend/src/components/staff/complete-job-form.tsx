'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { staffApi, staffQueryKeys } from '@/lib/api/staff';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const completeSchema = z.object({
  notes: z.string().optional(),
  // Signature requires customer full name for verification
  // TODO: Upgrade to canvas-based signature pad for production
  signature: z.string().min(3, 'Vui lòng nhập tên đầy đủ của khách hàng'),
});

type CompleteFormData = z.infer<typeof completeSchema>;

interface CompleteJobFormProps {
  jobId: string | number;
  onSuccess?: () => void;
}

export function CompleteJobForm({ jobId, onSuccess }: CompleteJobFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<CompleteFormData>({
    resolver: zodResolver(completeSchema),
    defaultValues: {
      notes: '',
      signature: '',
    },
  });

  const completeJob = useMutation({
    mutationFn: (data: CompleteFormData) =>
      staffApi.completeJob(jobId, {
        notes: data.notes,
        signature: data.signature,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffQueryKeys.all });
      toast.success('Đã hoàn thành công việc');
      onSuccess?.();
      router.push('/staff/jobs');
    },
    onError: () => {
      toast.error('Không thể hoàn thành công việc');
    },
  });

  const handleSubmit = form.handleSubmit((data) => {
    completeJob.mutate(data);
  });

  // Simple signature input - can be enhanced with canvas-based signature later
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold">Hoàn thành công việc</h2>

      <div className="space-y-2">
        <Label htmlFor="notes">Ghi chú (tùy chọn)</Label>
        <Textarea
          id="notes"
          {...form.register('notes')}
          placeholder="Ghi chú thêm về công việc..."
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="signature">Xác nhận của khách hàng *</Label>
        <Textarea
          id="signature"
          {...form.register('signature')}
          placeholder="Nhập họ tên đầy đủ của khách hàng..."
          rows={2}
        />
        {form.formState.errors.signature && (
          <p className="text-sm text-destructive">
            {form.formState.errors.signature.message}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Yêu cầu khách hàng cung cấp họ tên đầy đủ để xác nhận hoàn thành
        </p>
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={completeJob.isPending}
      >
        {completeJob.isPending ? 'Đang xử lý...' : 'Xác nhận hoàn thành'}
      </Button>
    </form>
  );
}
