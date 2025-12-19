'use client';

import { useParams, useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi, adminQueryKeys } from '@/lib/api/admin';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect } from 'react';

const updateStaffSchema = z.object({
  name: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
  phone: z.string().regex(/^0\d{9}$/, 'Số điện thoại không hợp lệ'),
  skills: z.array(z.number()).min(1, 'Chọn ít nhất 1 kỹ năng'),
  status: z.enum(['active', 'inactive']),
  base_salary: z.number().min(0, 'Lương cơ bản không hợp lệ'),
});

type UpdateStaffForm = z.infer<typeof updateStaffSchema>;

export default function EditStaffPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const staffId = Number(params.id);

  const { data: staffData, isLoading: staffLoading } = useQuery({
    queryKey: adminQueryKeys.staff({ id: staffId }),
    queryFn: () => adminApi.getStaff({ id: staffId }),
    enabled: !!staffId,
  });

  const { data: servicesData } = useQuery({
    queryKey: adminQueryKeys.services(),
    queryFn: adminApi.getServices,
  });

  const staff = staffData?.items?.[0];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<UpdateStaffForm>({
    resolver: zodResolver(updateStaffSchema),
    defaultValues: {
      status: 'active',
      skills: [],
      base_salary: 0,
    },
  });

  // Populate form when staff data loads
  useEffect(() => {
    if (staff) {
      reset({
        name: staff.name,
        phone: staff.phone,
        skills: staff.skills.map((s) => s.id),
        status: staff.status as 'active' | 'inactive',
        base_salary: staff.base_salary,
      });
    }
  }, [staff, reset]);

  const selectedSkills = watch('skills');
  const status = watch('status');

  const updateMutation = useMutation({
    mutationFn: (data: UpdateStaffForm) => adminApi.updateStaff(staffId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.staff() });
      toast.success('Cập nhật nhân viên thành công');
      router.push('/admin/staff');
    },
    onError: () => {
      toast.error('Không thể cập nhật nhân viên');
    },
  });

  const onSubmit = (data: UpdateStaffForm) => {
    updateMutation.mutate(data);
  };

  const toggleSkill = (serviceId: number) => {
    const current = selectedSkills || [];
    const newSkills = current.includes(serviceId)
      ? current.filter((id) => id !== serviceId)
      : [...current, serviceId];
    setValue('skills', newSkills, { shouldValidate: true });
  };

  if (staffLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!staff) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Không tìm thấy nhân viên</p>
        <Link href="/admin/staff">
          <Button variant="outline" className="mt-4">
            Quay lại
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/staff">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Chỉnh sửa nhân viên</h1>
          <p className="text-muted-foreground">
            @{staff.username} - {staff.name}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Personal Info */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin cá nhân</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={staff.username}
                  disabled
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">
                  Username không thể thay đổi
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Họ và tên</Label>
                <Input
                  id="name"
                  placeholder="Nhập họ và tên"
                  {...register('name')}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Số điện thoại</Label>
                <Input
                  id="phone"
                  placeholder="0901234567"
                  {...register('phone')}
                />
                {errors.phone && (
                  <p className="text-sm text-destructive">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Work Info */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin công việc</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="status">Trạng thái</Label>
                <Select
                  value={status}
                  onValueChange={(value: 'active' | 'inactive') =>
                    setValue('status', value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Đang làm việc</SelectItem>
                    <SelectItem value="inactive">Nghỉ việc</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="base_salary">Lương cơ bản (VND)</Label>
                <Input
                  id="base_salary"
                  type="number"
                  placeholder="0"
                  {...register('base_salary', { valueAsNumber: true })}
                />
                {errors.base_salary && (
                  <p className="text-sm text-destructive">
                    {errors.base_salary.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Kỹ năng (Dịch vụ có thể thực hiện)</Label>
                {errors.skills && (
                  <p className="text-sm text-destructive">
                    {errors.skills.message}
                  </p>
                )}
                <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto border rounded-md p-3">
                  {servicesData?.map((service) => (
                    <div
                      key={service.id}
                      className="flex items-center space-x-2"
                    >
                      <Checkbox
                        id={`skill-${service.id}`}
                        checked={selectedSkills?.includes(service.id)}
                        onCheckedChange={() => toggleSkill(service.id)}
                      />
                      <Label
                        htmlFor={`skill-${service.id}`}
                        className="font-normal cursor-pointer"
                      >
                        {service.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Link href="/admin/staff">
            <Button variant="outline" type="button">
              Hủy
            </Button>
          </Link>
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending && (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            )}
            Lưu thay đổi
          </Button>
        </div>
      </form>
    </div>
  );
}
