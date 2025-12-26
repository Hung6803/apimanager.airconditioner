'use client';

import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi, adminQueryKeys } from '@/lib/api/admin';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const createStaffSchema = z.object({
  username: z.string().min(3, 'Username phải có ít nhất 3 ký tự'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
  first_name: z.string().min(1, 'Vui lòng nhập họ'),
  last_name: z.string().min(1, 'Vui lòng nhập tên'),
  phone: z.string().regex(/^0\d{9}$/, 'Số điện thoại không hợp lệ'),
  employee_code: z.string().min(1, 'Vui lòng nhập mã nhân viên'),
  skills: z.array(z.string()).min(1, 'Chọn ít nhất 1 kỹ năng'),
  max_daily_jobs: z.number().min(1).max(10).optional(),
});

type CreateStaffForm = z.infer<typeof createStaffSchema>;

export default function CreateStaffPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: skillsData } = useQuery({
    queryKey: adminQueryKeys.skills(),
    queryFn: adminApi.getSkills,
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateStaffForm>({
    resolver: zodResolver(createStaffSchema),
    defaultValues: {
      skills: [],
      max_daily_jobs: 4,
    },
  });

  const selectedSkills = watch('skills');

  const createMutation = useMutation({
    mutationFn: adminApi.createStaff,
    onSuccess: () => {
      // Use partial key to match all staff queries regardless of filter params
      queryClient.invalidateQueries({ queryKey: ['admin', 'staff'] });
      toast.success('Thêm nhân viên thành công');
      router.push('/admin/staff');
    },
    onError: () => {
      toast.error('Không thể thêm nhân viên');
    },
  });

  const onSubmit = (data: CreateStaffForm) => {
    createMutation.mutate(data);
  };

  const toggleSkill = (serviceName: string) => {
    const current = selectedSkills || [];
    const newSkills = current.includes(serviceName)
      ? current.filter((name) => name !== serviceName)
      : [...current, serviceName];
    setValue('skills', newSkills, { shouldValidate: true });
  };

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
          <h1 className="text-2xl font-bold">Thêm nhân viên mới</h1>
          <p className="text-muted-foreground">
            Tạo tài khoản nhân viên mới trong hệ thống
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
                <Label htmlFor="password">Mật khẩu</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Nhập mật khẩu"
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

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Link href="/admin/staff">
            <Button variant="outline" type="button">
              Hủy
            </Button>
          </Link>
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending && (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            )}
            Thêm nhân viên
          </Button>
        </div>
      </form>
    </div>
  );
}
