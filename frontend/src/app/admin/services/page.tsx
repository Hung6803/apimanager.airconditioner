'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi, adminQueryKeys } from '@/lib/api/admin';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Pencil, Trash2, Loader2, Wrench } from 'lucide-react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AdminService,
  AdminSkill,
  ServiceType,
  SERVICE_TYPE_LABELS,
  SERVICE_TYPE_COLORS,
} from '@/types/admin';

const serviceSchema = z.object({
  name: z.string().min(2, 'Tên dịch vụ phải có ít nhất 2 ký tự'),
  service_type: z.enum(['installation', 'maintenance', 'repair']),
  description: z.string().optional(),
  base_price: z.number().min(0, 'Giá không hợp lệ'),
  estimated_duration_mins: z.number().min(15, 'Thời gian tối thiểu 15 phút'),
});

type ServiceForm = z.infer<typeof serviceSchema>;

export default function ServicesManagementPage() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<AdminService | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);

  const { data: services, isLoading } = useQuery({
    queryKey: adminQueryKeys.services(),
    queryFn: adminApi.getServices,
  });

  const { data: skills } = useQuery({
    queryKey: adminQueryKeys.skills(),
    queryFn: adminApi.getSkills,
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ServiceForm>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      service_type: 'maintenance',
      base_price: 0,
      estimated_duration_mins: 60,
    },
  });

  const serviceType = watch('service_type');

  const createMutation = useMutation({
    mutationFn: adminApi.createService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.services() });
      toast.success('Thêm dịch vụ thành công');
      handleCloseDialog();
    },
    onError: () => {
      toast.error('Không thể thêm dịch vụ');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: ServiceForm & { skill_ids?: string[] } }) =>
      adminApi.updateService(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.services() });
      toast.success('Cập nhật dịch vụ thành công');
      handleCloseDialog();
    },
    onError: () => {
      toast.error('Không thể cập nhật dịch vụ');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.services() });
      toast.success('Xóa dịch vụ thành công');
    },
    onError: () => {
      toast.error('Không thể xóa dịch vụ');
    },
  });

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingService(null);
    setSelectedSkillIds([]);
    reset({
      name: '',
      service_type: 'maintenance',
      description: '',
      base_price: 0,
      estimated_duration_mins: 60,
    });
  };

  const handleEdit = (service: AdminService) => {
    setEditingService(service);
    setSelectedSkillIds(service.skills?.map((s) => s.id) || []);
    reset({
      name: service.name,
      service_type: service.service_type,
      description: service.description || '',
      base_price: service.base_price,
      estimated_duration_mins: service.estimated_duration_mins,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa dịch vụ này?')) {
      deleteMutation.mutate(id);
    }
  };

  const toggleSkill = (skillId: string) => {
    setSelectedSkillIds((prev) =>
      prev.includes(skillId)
        ? prev.filter((id) => id !== skillId)
        : [...prev, skillId]
    );
  };

  const onSubmit = (data: ServiceForm) => {
    const payload = {
      ...data,
      skill_ids: selectedSkillIds,
    };
    if (editingService) {
      updateMutation.mutate({ id: editingService.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const filteredServices = services?.filter(
    (s) => typeFilter === 'all' || s.service_type === typeFilter
  );

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Quản lý dịch vụ</h1>
          <p className="text-muted-foreground">
            Danh sách các dịch vụ bảo trì, lắp đặt và sửa chữa máy lạnh
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          if (!open) handleCloseDialog();
          else setIsDialogOpen(true);
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Thêm dịch vụ
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingService ? 'Chỉnh sửa dịch vụ' : 'Thêm dịch vụ mới'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Tên dịch vụ</Label>
                <Input
                  id="name"
                  placeholder="VD: Vệ sinh máy lạnh"
                  {...register('name')}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="service_type">Loại dịch vụ</Label>
                <Select
                  value={serviceType}
                  onValueChange={(value: ServiceType) =>
                    setValue('service_type', value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="installation">Lắp đặt</SelectItem>
                    <SelectItem value="maintenance">Bảo trì</SelectItem>
                    <SelectItem value="repair">Sửa chữa</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Mô tả</Label>
                <Input
                  id="description"
                  placeholder="Mô tả chi tiết dịch vụ"
                  {...register('description')}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="base_price">Giá cơ bản (VND)</Label>
                  <Input
                    id="base_price"
                    type="number"
                    placeholder="0"
                    {...register('base_price', { valueAsNumber: true })}
                  />
                  {errors.base_price && (
                    <p className="text-sm text-destructive">
                      {errors.base_price.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="estimated_duration_mins">
                    Thời gian (phút)
                  </Label>
                  <Input
                    id="estimated_duration_mins"
                    type="number"
                    placeholder="60"
                    {...register('estimated_duration_mins', { valueAsNumber: true })}
                  />
                  {errors.estimated_duration_mins && (
                    <p className="text-sm text-destructive">
                      {errors.estimated_duration_mins.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Skills Selection */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Wrench className="h-4 w-4" />
                  Kỹ năng yêu cầu
                </Label>
                {skills && skills.length > 0 ? (
                  <ScrollArea className="h-[120px] border rounded-md p-3">
                    <div className="space-y-2">
                      {skills.map((skill) => (
                        <div
                          key={skill.id}
                          className="flex items-center space-x-2"
                        >
                          <Checkbox
                            id={`skill-${skill.id}`}
                            checked={selectedSkillIds.includes(skill.id)}
                            onCheckedChange={() => toggleSkill(skill.id)}
                          />
                          <label
                            htmlFor={`skill-${skill.id}`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                          >
                            {skill.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                ) : (
                  <p className="text-sm text-muted-foreground border rounded-md p-3">
                    Chưa có kỹ năng nào. Vui lòng thêm kỹ năng trong mục Quản lý kỹ năng.
                  </p>
                )}
                {selectedSkillIds.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Đã chọn {selectedSkillIds.length} kỹ năng
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseDialog}
                >
                  Hủy
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingService ? 'Cập nhật' : 'Thêm'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter */}
      <div className="flex gap-4">
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Loại dịch vụ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="installation">Lắp đặt</SelectItem>
            <SelectItem value="maintenance">Bảo trì</SelectItem>
            <SelectItem value="repair">Sửa chữa</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : filteredServices && filteredServices.length > 0 ? (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên dịch vụ</TableHead>
                <TableHead>Loại</TableHead>
                <TableHead>Kỹ năng yêu cầu</TableHead>
                <TableHead>Giá cơ bản</TableHead>
                <TableHead>Thời gian</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredServices.map((service) => (
                <TableRow key={service.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{service.name}</p>
                      {service.description && (
                        <p className="text-sm text-muted-foreground">
                          {service.description}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={SERVICE_TYPE_COLORS[service.service_type]}
                    >
                      {SERVICE_TYPE_LABELS[service.service_type]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {service.skills && service.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {service.skills.map((skill) => (
                          <Badge key={skill.id} variant="outline" className="text-xs">
                            {skill.name}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell>{formatPrice(service.base_price)}</TableCell>
                  <TableCell>{service.estimated_duration_mins} phút</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(service)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(service.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="text-center py-12 border rounded-lg bg-muted/50">
          <p className="text-muted-foreground mb-4">Chưa có dịch vụ nào</p>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Thêm dịch vụ đầu tiên
          </Button>
        </div>
      )}
    </div>
  );
}
