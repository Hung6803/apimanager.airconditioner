'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { AdminStaff } from '@/types/admin';
import { Edit, MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface StaffTableProps {
  staff: AdminStaff[];
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  isDeleting?: boolean;
}

export function StaffTable({ staff, onEdit, onDelete, isDeleting }: StaffTableProps) {
  if (staff.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground border rounded-lg">
        Không tìm thấy nhân viên nào
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nhân viên</TableHead>
            <TableHead>Mã NV</TableHead>
            <TableHead>Kỹ năng</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Công việc hôm nay</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {staff.map((member) => (
            <TableRow key={member.id}>
              <TableCell>
                <div>
                  <p className="font-medium">{member.full_name}</p>
                  <p className="text-sm text-muted-foreground">@{member.username}</p>
                </div>
              </TableCell>
              <TableCell>
                <span className="font-mono text-sm">{member.employee_code}</span>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {member.skills.slice(0, 2).map((skill, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                  {member.skills.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{member.skills.length - 2}
                    </Badge>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <Badge
                  variant="secondary"
                  className={member.is_available ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}
                >
                  {member.is_available ? 'Sẵn sàng' : 'Không khả dụng'}
                </Badge>
              </TableCell>
              <TableCell>
                <span className="font-medium">{member.jobs_today}</span>
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/admin/staff/${member.id}`}>
                        <Edit className="h-4 w-4 mr-2" />
                        Chỉnh sửa
                      </Link>
                    </DropdownMenuItem>
                    {onDelete && (
                      <DropdownMenuItem
                        onClick={() => onDelete(member.id)}
                        className="text-destructive"
                        disabled={isDeleting}
                      >
                        Xóa
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
