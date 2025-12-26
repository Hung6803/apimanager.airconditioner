// Admin API client

import { apiClient } from './client';
import type {
  AdminDashboardStats,
  AdminStaff,
  AdminStaffDetail,
  AdminJob,
  AdminOrder,
  AdminLeaveRequest,
  AdminService,
  AdminSkill,
  StaffSuggestion,
  FinancialSummary,
  FinanceOrder,
  CreateStaffInput,
  UpdateStaffInput,
  CreateJobInput,
  UpdateJobInput,
  CreateServiceInput,
  UpdateServiceInput,
  CreateSkillInput,
  UpdateSkillInput,
} from '@/types/admin';

// Paginated response type
interface PaginatedResponse<T> {
  items: T[];
  total: number;
}

type RawPaginatedResponse<T> =
  | {
      items?: T[];
      total?: number;
      count?: number;
    }
  | T[];

const normalizePaginatedResponse = <T>(
  data: RawPaginatedResponse<T>
): PaginatedResponse<T> => {
  if (Array.isArray(data)) {
    return {
      items: data,
      total: data.length,
    };
  }

  const items = Array.isArray(data.items) ? data.items : [];
  const total =
    typeof data.total === 'number'
      ? data.total
      : typeof data.count === 'number'
      ? data.count
      : items.length;

  return {
    items,
    total,
  };
};

// Query keys for React Query cache management
export const adminQueryKeys = {
  all: ['admin'] as const,
  stats: () => [...adminQueryKeys.all, 'stats'] as const,
  staff: (params?: Record<string, unknown>) =>
    [...adminQueryKeys.all, 'staff', params] as const,
  staffDetail: (id: string) =>
    [...adminQueryKeys.all, 'staff', 'detail', id] as const,
  jobs: (params?: Record<string, unknown>) =>
    [...adminQueryKeys.all, 'jobs', params] as const,
  orders: (params?: Record<string, unknown>) =>
    [...adminQueryKeys.all, 'orders', params] as const,
  suggestions: (jobId: number) =>
    [...adminQueryKeys.all, 'suggestions', jobId] as const,
  leaveRequests: (params?: Record<string, unknown>) =>
    [...adminQueryKeys.all, 'leave', params] as const,
  leaveCounts: () => [...adminQueryKeys.all, 'leave', 'counts'] as const,
  transfers: (params?: Record<string, unknown>) =>
    [...adminQueryKeys.all, 'transfers', params] as const,
  financeSummary: (params?: Record<string, unknown>) =>
    [...adminQueryKeys.all, 'finance', 'summary', params] as const,
  financeOrders: (params?: Record<string, unknown>) =>
    [...adminQueryKeys.all, 'finance', 'orders', params] as const,
  services: () => [...adminQueryKeys.all, 'services'] as const,
  skills: () => [...adminQueryKeys.all, 'skills'] as const,
};

export const adminApi = {
  // Dashboard
  getDashboardStats: async (): Promise<AdminDashboardStats> => {
    const { data } = await apiClient.get('/admin/dashboard/stats');
    return data;
  },

  // Staff
  getStaff: async (params?: {
    search?: string;
    status?: string;
    id?: number;
  }): Promise<AdminStaff[]> => {
    const { data } = await apiClient.get('/admin/staff', { params });
    return data;
  },

  createStaff: async (payload: CreateStaffInput): Promise<AdminStaff> => {
    const { data } = await apiClient.post('/admin/staff', payload);
    return data;
  },

  updateStaff: async (
    id: string,
    payload: UpdateStaffInput
  ): Promise<AdminStaff> => {
    const { data } = await apiClient.put(`/admin/staff/${id}`, payload);
    return data;
  },

  getStaffDetail: async (id: string): Promise<AdminStaffDetail> => {
    const { data } = await apiClient.get(`/admin/staff/${id}`);
    return data;
  },

  deleteStaff: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/staff/${id}`);
  },

  // Jobs
  getJobs: async (params?: {
    date_from?: string;  // Filter by start date (YYYY-MM-DD)
    date_to?: string;    // Filter by end date (YYYY-MM-DD)
    status?: string;
    search?: string;
    id?: number;
    unassigned?: boolean;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<AdminJob>> => {
    const { data } = await apiClient.get('/admin/jobs', { params });
    return normalizePaginatedResponse<AdminJob>(data);
  },

  createJob: async (payload: CreateJobInput): Promise<{ id: string; message: string }> => {
    const { data } = await apiClient.post('/admin/jobs', payload);
    return data;
  },

  getOrders: async (params?: {
    status?: string;
    preferred_date?: string;
    search?: string;
    has_job?: boolean;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<AdminOrder>> => {
    const { data } = await apiClient.get('/admin/orders/manage', { params });
    return normalizePaginatedResponse<AdminOrder>(data);
  },

  updateJob: async (
    id: number,
    payload: UpdateJobInput
  ): Promise<AdminJob> => {
    const { data } = await apiClient.patch(`/admin/jobs/${id}`, payload);
    return data;
  },

  // Scheduling
  getStaffSuggestions: async (jobId: number): Promise<StaffSuggestion[]> => {
    const { data } = await apiClient.get(`/admin/jobs/${jobId}/suggestions`);
    return data;
  },

  getOrderSuggestions: async (params: {
    target_date: string;
    service_types: string;
    district: string;
  }): Promise<StaffSuggestion[]> => {
    const { data } = await apiClient.get('/admin/scheduling/suggestions', {
      params,
    });
    return data;
  },

  assignJob: async (
    jobId: number,
    staffId: number
  ): Promise<{ message: string }> => {
    const { data } = await apiClient.post(`/admin/jobs/${jobId}/assign`, {
      staff_id: staffId,
    });
    return data;
  },

  autoAssign: async (
    dateFrom: string,
    dateTo: string
  ): Promise<{
    assigned: { job_id: string; staff_id: string; staff_name: string }[];
    unassigned: { job_id: string; reason: string }[];
    assigned_count: number;
  }> => {
    const { data } = await apiClient.post('/admin/scheduling/auto-assign', {
      date_from: dateFrom,
      date_to: dateTo,
    });
    return data;
  },

  // Leave requests
  getLeaveCounts: async (): Promise<{
    pending: number;
    approved: number;
    rejected: number;
    total: number;
  }> => {
    const { data } = await apiClient.get('/admin/leave-requests/counts');
    return data;
  },

  getLeaveRequests: async (params?: {
    status?: string;
  }): Promise<PaginatedResponse<AdminLeaveRequest>> => {
    const { data } = await apiClient.get('/admin/leave-requests', { params });
    return normalizePaginatedResponse<AdminLeaveRequest>(data);
  },

  reviewLeave: async (
    id: number,
    action: 'approve' | 'reject',
    note?: string
  ): Promise<AdminLeaveRequest> => {
    const { data} = await apiClient.post(`/admin/leave-requests/${id}/review`, {
      status: action === 'approve' ? 'approved' : 'rejected',
      review_notes: note || '',
    });
    return data;
  },

  // NOTE: Transfer requests are handled via job swap mechanism in backend
  // Admin should use job assignment workflow instead of separate transfer endpoints
  // For job swaps, staff members create swap requests that can be viewed/managed differently

  // Finance
  getFinancialSummary: async (params: {
    start_date: string;
    end_date: string;
  }): Promise<FinancialSummary> => {
    // Backend expects year/month, use start_date
    const date = new Date(params.start_date);
    const { data } = await apiClient.get('/admin/finance/summary', {
      params: {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
      },
    });
    return data;
  },

  getFinanceOrders: async (params: {
    year: number;
    month: number;
    payment_status?: string;
  }): Promise<PaginatedResponse<FinanceOrder>> => {
    const { data } = await apiClient.get('/admin/finance/orders', { params });
    return normalizePaginatedResponse<FinanceOrder>(data);
  },

  // Services
  getServices: async (): Promise<AdminService[]> => {
    const { data } = await apiClient.get('/admin/services');
    return data;
  },

  getService: async (id: string): Promise<AdminService> => {
    const { data } = await apiClient.get(`/admin/services/${id}`);
    return data;
  },

  createService: async (payload: CreateServiceInput): Promise<AdminService> => {
    const { data } = await apiClient.post('/admin/services', payload);
    return data;
  },

  updateService: async (
    id: string,
    payload: UpdateServiceInput
  ): Promise<AdminService> => {
    const { data } = await apiClient.patch(`/admin/services/${id}`, payload);
    return data;
  },

  deleteService: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/services/${id}`);
  },

  // Skills
  getSkills: async (): Promise<AdminSkill[]> => {
    const { data } = await apiClient.get('/admin/skills');
    return data;
  },

  getSkill: async (id: string): Promise<AdminSkill> => {
    const { data } = await apiClient.get(`/admin/skills/${id}`);
    return data;
  },

  createSkill: async (payload: CreateSkillInput): Promise<AdminSkill> => {
    const { data } = await apiClient.post('/admin/skills', payload);
    return data;
  },

  updateSkill: async (
    id: string,
    payload: UpdateSkillInput
  ): Promise<AdminSkill> => {
    const { data } = await apiClient.patch(`/admin/skills/${id}`, payload);
    return data;
  },

  deleteSkill: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/skills/${id}`);
  },
};
