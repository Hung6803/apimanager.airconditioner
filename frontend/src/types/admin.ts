// Admin portal types

// Dashboard stats - matches backend AdminDashboardStatsSchema
export interface AdminDashboardStats {
  jobs_pending: number;
  jobs_today: number;
  orders_pending: number;
  orders_this_week: number;
  staff_available: number;
  staff_total: number;
  leave_requests_pending: number;
}

// Alert types
export interface AdminAlert {
  type: 'warning' | 'info' | 'error';
  message: string;
  action?: string;
}

// Staff types
export interface AdminStaff {
  id: string;
  username: string;
  full_name: string;
  employee_code: string;
  skills: string[];
  is_available: boolean;
  jobs_today: number;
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
  first_name: string;
  last_name: string;
  phone: string;
  employee_code: string;
  skills: string[];
  max_daily_jobs?: number;
}

export interface UpdateStaffInput {
  username?: string;
  password?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  email?: string;
  employee_code?: string;
  skills?: string[];
  max_daily_jobs?: number;
  is_available?: boolean;
}

// Detailed staff info for edit page
export interface AdminStaffDetail {
  id: string;
  username: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  employee_code: string;
  skills: string[];
  is_available: boolean;
  max_daily_jobs: number;
  jobs_total: number;
  jobs_completed: number;
  jobs_today: number;
  created_at: string;
}

// Job types for admin
export interface AdminJob {
  id: number;
  order_id: number;
  order_number: string;  // Order number for display (e.g., #ORD-679B53D3)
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
  order_id: string;
  scheduled_date: string; // YYYY-MM-DD
  scheduled_time: string; // HH:mm:ss
  assigned_staff_id: string; // Mandatory staff assignment
  estimated_duration_mins?: number;
  base_payment?: number;
}

export interface UpdateJobInput {
  scheduled_date?: string;
  scheduled_time?: string;
  address?: string;
  notes?: string;
  status?: AdminJobStatus;
}

export interface AdminOrder {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  customer_name: string;
  customer_phone: string;
  district: string;
  address: string;
  preferred_date?: string;
  preferred_time_slot?: string | null;
  service_types: string[];
  skill_names: string[];  // Skill names from Service.skills M2M for staff matching
  total: number;
  created_at: string;
  has_job: boolean;
}

// Staff suggestions
export interface StaffSuggestion {
  staff_id: number;
  name?: string;
  staff_name?: string;
  score: number;
  reasons: string[];
  warnings: string[];
  jobs_today?: number;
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
  order_number: string;
  customer_name: string;
  service_name: string;
  total: number;
  status: string;
  completed_at: string;
}

// Services
export interface ServiceSkill {
  id: string;
  name: string;
}

export interface AdminService {
  id: string;
  name: string;
  service_type: ServiceType;
  description: string;
  base_price: number;
  estimated_duration_mins: number;
  skills: ServiceSkill[];  // Skills required for this service
}

export type ServiceType = 'installation' | 'maintenance' | 'repair';

export const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  installation: 'Lắp đặt',
  maintenance: 'Bảo trì',
  repair: 'Sửa chữa',
};

export const SERVICE_TYPE_COLORS: Record<ServiceType, string> = {
  installation: 'bg-blue-100 text-blue-800',
  maintenance: 'bg-green-100 text-green-800',
  repair: 'bg-orange-100 text-orange-800',
};

export interface CreateServiceInput {
  name: string;
  service_type: ServiceType;
  description?: string;
  base_price: number;
  estimated_duration_mins: number;
  skill_ids?: string[];  // IDs of skills required for this service
}

export interface UpdateServiceInput {
  name?: string;
  service_type?: ServiceType;
  description?: string;
  base_price?: number;
  estimated_duration_mins?: number;
  skill_ids?: string[];  // Update skills if provided
}

// Skills
export interface AdminSkill {
  id: string;
  name: string;
  description: string;
}

export interface CreateSkillInput {
  name: string;
  description?: string;
}

export interface UpdateSkillInput {
  name?: string;
  description?: string;
}

// Time slot labels
export const TIME_SLOT_LABELS = {
  morning: 'Sáng (8h-12h)',
  afternoon: 'Chiều (13h-17h)',
  evening: 'Tối (18h-21h)',
};
