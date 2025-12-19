// Admin API client

import { apiClient } from './client';
import type {
  AdminDashboardStats,
  AdminStaff,
  AdminJob,
  AdminLeaveRequest,
  AdminService,
  StaffSuggestion,
  FinancialSummary,
  FinanceOrder,
  CreateStaffInput,
  UpdateStaffInput,
  CreateJobInput,
  UpdateJobInput,
} from '@/types/admin';

// Paginated response type
interface PaginatedResponse<T> {
  items: T[];
  total: number;
}

// Query keys for React Query cache management
export const adminQueryKeys = {
  all: ['admin'] as const,
  stats: () => [...adminQueryKeys.all, 'stats'] as const,
  staff: (params?: Record<string, unknown>) =>
    [...adminQueryKeys.all, 'staff', params] as const,
  jobs: (params?: Record<string, unknown>) =>
    [...adminQueryKeys.all, 'jobs', params] as const,
  suggestions: (jobId: number) =>
    [...adminQueryKeys.all, 'suggestions', jobId] as const,
  leaveRequests: (params?: Record<string, unknown>) =>
    [...adminQueryKeys.all, 'leave', params] as const,
  transfers: (params?: Record<string, unknown>) =>
    [...adminQueryKeys.all, 'transfers', params] as const,
  financeSummary: (params?: Record<string, unknown>) =>
    [...adminQueryKeys.all, 'finance', 'summary', params] as const,
  financeOrders: (params?: Record<string, unknown>) =>
    [...adminQueryKeys.all, 'finance', 'orders', params] as const,
  services: () => [...adminQueryKeys.all, 'services'] as const,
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
  }): Promise<PaginatedResponse<AdminStaff>> => {
    const { data } = await apiClient.get('/admin/staff', { params });
    return data;
  },

  createStaff: async (payload: CreateStaffInput): Promise<AdminStaff> => {
    const { data } = await apiClient.post('/admin/staff', payload);
    return data;
  },

  updateStaff: async (
    id: number,
    payload: UpdateStaffInput
  ): Promise<AdminStaff> => {
    const { data } = await apiClient.put(`/admin/staff/${id}`, payload);
    return data;
  },

  deleteStaff: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/staff/${id}`);
  },

  // Jobs
  getJobs: async (params?: {
    date?: string;
    status?: string;
    search?: string;
    id?: number;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<AdminJob>> => {
    const { data } = await apiClient.get('/admin/jobs', { params });
    return data;
  },

  createJob: async (payload: CreateJobInput): Promise<AdminJob> => {
    const { data } = await apiClient.post('/admin/jobs', payload);
    return data;
  },

  updateJob: async (
    id: number,
    payload: UpdateJobInput
  ): Promise<AdminJob> => {
    const { data } = await apiClient.put(`/admin/jobs/${id}`, payload);
    return data;
  },

  // Scheduling
  getStaffSuggestions: async (jobId: number): Promise<StaffSuggestion[]> => {
    const { data } = await apiClient.get(`/admin/jobs/${jobId}/suggestions`);
    return data;
  },

  assignJob: async (jobId: number, staffId: number): Promise<AdminJob> => {
    const { data } = await apiClient.post(`/admin/jobs/${jobId}/assign`, {
      staff_id: staffId,
    });
    return data;
  },

  autoAssign: async (date: string): Promise<{ assigned_count: number }> => {
    const { data } = await apiClient.post('/admin/scheduling/auto-assign', {
      date,
    });
    return data;
  },

  // Leave requests
  getLeaveRequests: async (params?: {
    status?: string;
  }): Promise<PaginatedResponse<AdminLeaveRequest>> => {
    const { data } = await apiClient.get('/admin/leave-requests', { params });
    return data;
  },

  reviewLeave: async (
    id: number,
    action: 'approve' | 'reject',
    note?: string
  ): Promise<AdminLeaveRequest> => {
    const { data } = await apiClient.post(`/admin/leave-requests/${id}/review`, {
      action,
      note,
    });
    return data;
  },

  // Transfer requests
  getTransferRequests: async (params?: {
    status?: string;
  }): Promise<PaginatedResponse<AdminJob>> => {
    const { data } = await apiClient.get('/admin/transfer-requests', { params });
    return data;
  },

  reviewTransfer: async (
    id: number,
    action: 'approve' | 'reject',
    newStaffId?: number
  ): Promise<void> => {
    await apiClient.post(`/admin/transfer-requests/${id}/review`, {
      action,
      new_staff_id: newStaffId,
    });
  },

  // Finance
  getFinancialSummary: async (params: {
    start_date: string;
    end_date: string;
  }): Promise<FinancialSummary> => {
    const { data } = await apiClient.get('/admin/finance/summary', { params });
    return data;
  },

  getFinanceOrders: async (params: {
    start_date: string;
    end_date: string;
  }): Promise<PaginatedResponse<FinanceOrder>> => {
    const { data } = await apiClient.get('/admin/finance/orders', { params });
    return data;
  },

  // Services
  getServices: async (): Promise<AdminService[]> => {
    const { data } = await apiClient.get('/admin/services');
    return data;
  },
};
