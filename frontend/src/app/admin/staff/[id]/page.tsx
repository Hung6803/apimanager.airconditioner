'use client';

import { useParams, useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi, adminQueryKeys } from '@/lib/api/admin';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect } from 'react';
import type { UpdateStaffInput } from '@/types/admin';

const updateStaffSchema = z.object({
  username: z.string().min(3, 'Username phải có ít nhất 3 ký tự'),
  password: z.string().optional(),
  first_name: z.string().min(1, 'Vui lòng nhập họ'),
  last_name: z.string().min(1, 'Vui lòng nhập tên'),
  phone: z.string().regex(/^0\d{9}$/, 'Số điện thoại không hợp lệ'),
  email: z.string().email('Email không hợp lệ').or(z.literal('')).optional(),
  employee_code: z.string().min(1, 'Vui lòng nhập mã nhân viên'),
  skills: z.array(z.string()).min(1, 'Chọn ít nhất 1 kỹ năng'),
  max_daily_jobs: z.number().min(1).max(10),
  is_available: z.boolean(),
});

type UpdateStaffForm = z.infer<typeof updateStaffSchema>;

export default function EditStaffPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const staffId = params.id as string;

  // Fetch staff detail
  const { data: staff, isLoading: staffLoading } = useQuery({
    queryKey: adminQueryKeys.staffDetail(staffId),
    queryFn: () => adminApi.getStaffDetail(staffId),
  });

  const { data: skillsData } = useQuery({
    queryKey: adminQueryKeys.skills(),
    queryFn: adminApi.getSkills,
  });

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
      username: '',
      password: '',
      first_name: '',
      last_name: '',
      phone: '',
      email: '',
      employee_code: '',
      skills: [],
      max_daily_jobs: 4,
      is_available: true,
    },
  });

  // Populate form when staff data loads
  useEffect(() => {
    if (staff) {
      reset({
        username: staff.username,
        password: '', // Don't populate password
        first_name: staff.first_name,
        last_name: staff.last_name,
        phone: staff.phone || '',
        email: staff.email || '',
        employee_code: staff.employee_code,
        skills: staff.skills,
        max_daily_jobs: staff.max_daily_jobs,
        is_available: staff.is_available,
      });
    }
  }, [staff, reset]);

  const selectedSkills = watch('skills');
  const isAvailable = watch('is_available');

  const updateMutation = useMutation({
    mutationFn: (data: UpdateStaffInput) => adminApi.updateStaff(staffId, data),
    onSuccess: () => {
      // Use partial key to match all staff queries regardless of filter params
      queryClient.invalidateQueries({ queryKey: ['admin', 'staff'] });
      toast.success('Cập nhật nhân viên thành công');
      router.push('/admin/staff');
    },
    onError: (error: Error & { response?: { data?: { error?: string } } }) => {
      const message = error.response?.data?.error || 'Không thể cập nhật nhân viên';
      toast.error(message);
    },
  });

  const onSubmit = (data: UpdateStaffForm) => {
    // Only include password if it was changed
    const payload: UpdateStaffInput = {
      username: data.username,
      first_name: data.first_name,
      last_name: data.last_name,
      phone: data.phone,
      email: data.email || undefined,
      employee_code: data.employee_code,
      skills: data.skills,
      max_daily_jobs: data.max_daily_jobs,
      is_available: data.is_available,
    };

    if (data.password && data.password.length >= 6) {
      payload.password = data.password;
    }

    updateMutation.mutate(payload);
  };

  const toggleSkill = (skillName: string) => {
    const current = selectedSkills || [];
    const newSkills = current.includes(skillName)
      ? current.filter((name) => name !== skillName)
      : [...current, skillName];
    setValue('skills', newSkills, { shouldValidate: true });
  };

  if (staffLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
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
            @{staff.username} - {staff.first_name} {staff.last_name}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Account Info */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin tài khoản</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  placeholder="Nhập username"
                  {...register('username')}
                />
                {errors.username && (
                  <p className="text-sm text-destructive">
                    {errors.username.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Mật khẩu mới (để trống nếu không đổi)</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Nhập mật khẩu mới"
                  {...register('password')}
                />
                {errors.password && (
                  <p className="text-sm text-destructive">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="employee_code">Mã nhân viên</Label>
                <Input
                  id="employee_code"
                  placeholder="VD: NV001"
                  {...register('employee_code')}
                />
                {errors.employee_code && (
                  <p className="text-sm text-destructive">
                    {errors.employee_code.message}
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-2 p-2 border rounded-md">
                <Checkbox
                  id="is_available"
                  checked={isAvailable}
                  onCheckedChange={(checked: boolean) => setValue('is_available', checked)}
                />
                <Label htmlFor="is_available" className="font-normal cursor-pointer">
                  {isAvailable ? 'Sẵn sàng nhận việc' : 'Không khả dụng'}
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Personal Info */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin cá nhân</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">Họ</Label>
                  <Input
                    id="first_name"
                    placeholder="Nguyễn"
                    {...register('first_name')}
                  />
                  {errors.first_name && (
                    <p className="text-sm text-destructive">
                      {errors.first_name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="last_name">Tên</Label>
                  <Input
                    id="last_name"
                    placeholder="Văn A"
                    {...register('last_name')}
                  />
                  {errors.last_name && (
                    <p className="text-sm text-destructive">
                      {errors.last_name.message}
                    </p>
                  )}
                </div>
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

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@example.com"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="max_daily_jobs">Số công việc tối đa/ngày</Label>
                <Input
                  id="max_daily_jobs"
                  type="number"
                  min={1}
                  max={10}
                  {...register('max_daily_jobs', { valueAsNumber: true })}
                />
                {errors.max_daily_jobs && (
                  <p className="text-sm text-destructive">
                    {errors.max_daily_jobs.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Skills */}
        <Card>
          <CardHeader>
            <CardTitle>Kỹ năng</CardTitle>
          </CardHeader>
          <CardContent>
            {errors.skills && (
              <p className="text-sm text-destructive mb-2">
                {errors.skills.message}
              </p>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {!skillsData || skillsData.length === 0 ? (
                <p className="text-sm text-muted-foreground col-span-full py-4">
                  Chưa có kỹ năng nào. Vui lòng{' '}
                  <Link href="/admin/skills" className="text-primary underline">
                    thêm kỹ năng
                  </Link>{' '}
                  trước.
                </p>
              ) : (
                skillsData.map((skill) => (
                  <div
                    key={skill.id}
                    className="flex items-center space-x-2 p-2 border rounded-md hover:bg-muted/50"
                  >
                    <Checkbox
                      id={`skill-${skill.id}`}
                      checked={selectedSkills?.includes(skill.name)}
                      onCheckedChange={() => toggleSkill(skill.name)}
                    />
                    <Label
                      htmlFor={`skill-${skill.id}`}
                      className="font-normal cursor-pointer flex-1"
                    >
                      {skill.name}
                    </Label>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Statistics (Read-only) */}
        <Card>
          <CardHeader>
            <CardTitle>Thống kê</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold">{staff.jobs_today}</p>
                <p className="text-sm text-muted-foreground">Việc hôm nay</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{staff.jobs_completed}</p>
                <p className="text-sm text-muted-foreground">Đã hoàn thành</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{staff.jobs_total}</p>
                <p className="text-sm text-muted-foreground">Tổng công việc</p>
              </div>
            </div>
          </CardContent>
        </Card>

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
