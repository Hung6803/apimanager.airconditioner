// Admin portal types

// Dashboard stats
export interface AdminDashboardStats {
  today_orders: number;
  unassigned_jobs: number;
  pending_leaves: number;
  monthly_revenue: number;
  staff_count: number;
  completed_jobs_today: number;
}

// Alert types
export interface AdminAlert {
  type: 'warning' | 'info' | 'error';
  message: string;
  action?: string;
}

// Staff types
export interface AdminStaff {
  id: number;
  username: string;
  name: string;
  phone: string;
  email?: string;
  skills: { id: number; name: string }[];
  status: StaffStatus;
  base_salary: number;
  jobs_today: number;
  jobs_completed: number;
  created_at: string;
}

export type StaffStatus = 'active' | 'inactive' | 'on_leave';

export const STAFF_STATUS_LABELS: Record<StaffStatus, string> = {
  active: 'Đang làm việc',
  inactive: 'Tạm nghỉ',
  on_leave: 'Đang nghỉ phép',
};

export const STAFF_STATUS_COLORS: Record<StaffStatus, string> = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
  on_leave: 'bg-yellow-100 text-yellow-800',
};

export interface CreateStaffInput {
  username: string;
  password: string;
  name: string;
  phone: string;
  email?: string;
  skills: number[];
  status: 'active' | 'inactive';
  base_salary: number;
}

export interface UpdateStaffInput {
  name?: string;
  phone?: string;
  email?: string;
  skills?: number[];
  status?: 'active' | 'inactive';
  base_salary?: number;
}

// Job types for admin
export interface AdminJob {
  id: number;
  order_id: number;
  status: AdminJobStatus;
  service_name: string;
  customer_name: string;
  customer_phone: string;
  customer_address?: string;
  address: string;
  scheduled_date: string;
  scheduled_time_slot: string;
  assigned_staff?: string;
  staff_phone?: string;
  notes?: string;
  total?: number;
  completed_at?: string;
  completion_notes?: string;
  signature?: string;
  created_at: string;
}

export type AdminJobStatus = 'pending' | 'assigned' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';

export const ADMIN_JOB_STATUS_LABELS: Record<AdminJobStatus, string> = {
  pending: 'Chờ phân công',
  assigned: 'Đã phân công',
  accepted: 'Đã nhận',
  in_progress: 'Đang thực hiện',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

export const ADMIN_JOB_STATUS_COLORS: Record<AdminJobStatus, string> = {
  pending: 'bg-orange-100 text-orange-800',
  assigned: 'bg-blue-100 text-blue-800',
  accepted: 'bg-indigo-100 text-indigo-800',
  in_progress: 'bg-purple-100 text-purple-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export interface CreateJobInput {
  customer_phone: string;
  service_id: string;
  scheduled_date: string;
  scheduled_time: 'morning' | 'afternoon' | 'evening';
  address: string;
  notes?: string;
  assign_staff?: string;
}

export interface UpdateJobInput {
  scheduled_date?: string;
  scheduled_time?: string;
  address?: string;
  notes?: string;
  status?: AdminJobStatus;
}

// Staff suggestions
export interface StaffSuggestion {
  staff_id: number;
  name: string;
  score: number;
  reasons: string[];
  warnings: string[];
  jobs_today: number;
}

// Leave request for admin review
export interface AdminLeaveRequest {
  id: number;
  staff_id: number;
  staff_name: string;
  type: 'annual' | 'sick' | 'personal';
  start_date: string;
  end_date: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  reviewed_at?: string;
  reviewer_note?: string;
}

// Finance types
export interface FinancialSummary {
  total_revenue: number;
  completed_orders: number;
  average_order_value: number;
  revenue_change?: number;
  orders_change?: number;
  top_service?: string;
  revenue_by_service: RevenueByService[];
  daily_stats: DailyStats[];
}

export interface RevenueByService {
  service_name: string;
  revenue: number;
}

export interface DailyStats {
  date: string;
  revenue: number;
  orders: number;
}

export interface FinanceOrder {
  id: number;
  customer_name: string;
  service_name: string;
  total: number;
  status: string;
  completed_at: string;
}

// Services
export interface AdminService {
  id: number;
  name: string;
  base_price?: number;
  category?: string;
}

// Skill options
export const SKILL_OPTIONS = [
  'Lắp đặt máy lạnh',
  'Bảo trì định kỳ',
  'Sửa chữa',
  'Vệ sinh máy lạnh',
  'Thay gas',
];

// Time slot labels
export const TIME_SLOT_LABELS = {
  morning: 'Sáng (8h-12h)',
  afternoon: 'Chiều (13h-17h)',
  evening: 'Tối (18h-21h)',
};
