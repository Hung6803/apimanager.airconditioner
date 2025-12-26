// Staff portal types

// Job status types
export type JobStatus = 'assigned' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  assigned: 'Chờ nhận',
  accepted: 'Đã nhận',
  in_progress: 'Đang làm',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

export const JOB_STATUS_COLORS: Record<JobStatus, string> = {
  assigned: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-purple-100 text-purple-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

// Job item in order
export interface JobItem {
  name: string;
  quantity: number;
  unit_price: number;
}

// Staff job
export interface StaffJob {
  id: number;
  order_id: number;
  order_number: string;  // Order number for display (e.g., ORD-679B53D3)
  status: JobStatus;
  service_name: string;
  customer_name: string;
  customer_phone: string;
  address: string;
  scheduled_date: string;
  scheduled_time_slot: string;
  items?: JobItem[];
  notes?: string;
  created_at: string;
  started_at?: string;
  completed_at?: string;
}

// Complete job input
export interface CompleteJobInput {
  notes?: string;
  signature: string;
  photos?: string[];
}

// Transfer job input
export interface TransferJobInput {
  target_staff_id: string;
  reason: string;
}

// Other staff member (for transfer requests)
export interface OtherStaff {
  id: string;
  name: string;
  employee_code: string;
}

// Staff stats - matches backend StaffStatsSchema
export interface StaffStats {
  jobs_today: number;
  jobs_this_week: number;
  jobs_pending: number;
  jobs_in_progress: number;
  jobs_completed_month: number;
  earnings_month: number;
}

// Leave request types
export type LeaveType = 'annual' | 'sick' | 'personal';

export const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  annual: 'Nghỉ phép năm',
  sick: 'Nghỉ bệnh',
  personal: 'Nghỉ cá nhân',
};

export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export const LEAVE_STATUS_LABELS: Record<LeaveStatus, string> = {
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  rejected: 'Từ chối',
  cancelled: 'Đã hủy',
};

export const LEAVE_STATUS_COLORS: Record<LeaveStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  cancelled: 'bg-gray-100 text-gray-800',
};

export interface LeaveRequest {
  id: number;
  type: LeaveType;
  start_date: string;
  end_date: string;
  reason: string;
  status: LeaveStatus;
  created_at: string;
  reviewed_at?: string;
  reviewer_note?: string;
}

export interface CreateLeaveInput {
  type: LeaveType;
  start_date: string;
  end_date: string;
  reason: string;
}

// Swap request types
export type SwapStatus = 'pending' | 'accepted' | 'rejected';

export const SWAP_STATUS_LABELS: Record<SwapStatus, string> = {
  pending: 'Chờ xác nhận',
  accepted: 'Đã chấp nhận',
  rejected: 'Từ chối',
};

export const SWAP_STATUS_COLORS: Record<SwapStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

export interface SwapRequest {
  id: number;
  job_id: string;
  order_number: string;
  job_date: string;
  job_service: string;
  from_staff_name: string;
  to_staff_name: string;
  reason: string;
  status: SwapStatus;
}

// Salary types
export interface SalaryJob {
  id: number;
  service_name: string;
  completed_date: string;
  commission: number;
}

export interface SalaryReport {
  year: number;
  month: number;
  base: number;
  commission: number;
  bonus: number;
  deductions: number;
  total: number;
  jobs_completed: number;
  jobs?: SalaryJob[];
}

// Staff profile
export interface StaffProfile {
  id: number;
  username: string;
  full_name: string;
  phone: string;
  email?: string;
  role: string;
  joined_at: string;
}
