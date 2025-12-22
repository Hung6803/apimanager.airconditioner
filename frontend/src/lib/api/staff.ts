// Staff API client

import { apiClient } from './client';
import type {
  StaffJob,
  StaffStats,
  StaffProfile,
  LeaveRequest,
  CreateLeaveInput,
  SwapRequest,
  SalaryReport,
  CompleteJobInput,
  TransferJobInput,
} from '@/types/staff';

// Some staff endpoints currently use Ninja's @paginate decorator on the backend,
// which wraps the payload in `{ items, count }`. Normalize so callers always
// receive a flat array and we don't have to duplicate the check in every hook.
type PaginatedResponse<T> = {
  items?: T[];
  total?: number;
  count?: number;
};

const unwrapListResponse = <T>(data: T[] | PaginatedResponse<T>): T[] => {
  if (Array.isArray(data)) {
    return data;
  }
  if (Array.isArray(data.items)) {
    return data.items;
  }
  return [];
};

// Query keys for React Query cache management
export const staffQueryKeys = {
  all: ['staff'] as const,
  profile: () => [...staffQueryKeys.all, 'profile'] as const,
  stats: () => [...staffQueryKeys.all, 'stats'] as const,
  jobs: (params?: { date?: string; status?: string }) =>
    [...staffQueryKeys.all, 'jobs', params] as const,
  job: (id: string | number) => [...staffQueryKeys.all, 'jobs', id] as const,
  leaveRequests: () => [...staffQueryKeys.all, 'leave-requests'] as const,
  swapsReceived: () => [...staffQueryKeys.all, 'swaps', 'received'] as const,
  swapsSent: () => [...staffQueryKeys.all, 'swaps', 'sent'] as const,
  salary: (year: number, month: number) =>
    [...staffQueryKeys.all, 'salary', year, month] as const,
};

export const staffApi = {
  // Profile
  getProfile: async (): Promise<StaffProfile> => {
    const { data } = await apiClient.get('/staff/profile');
    return data;
  },

  // Stats
  getStats: async (): Promise<StaffStats> => {
    const { data } = await apiClient.get('/staff/stats');
    return data;
  },

  // Jobs
  getJobs: async (
    params?: { date?: string; status?: string }
  ): Promise<StaffJob[]> => {
    const { data } = await apiClient.get<StaffJob[] | PaginatedResponse<StaffJob>>(
      '/staff/jobs',
      { params }
    );
    return unwrapListResponse(data);
  },

  getJob: async (id: string | number): Promise<StaffJob> => {
    const { data } = await apiClient.get(`/staff/jobs/${id}`);
    return data;
  },

  acceptJob: async (id: string | number): Promise<StaffJob> => {
    await apiClient.post(`/staff/jobs/${id}/accept`);
    // Backend returns {message}, fetch updated job
    const { data } = await apiClient.get(`/staff/jobs/${id}`);
    return data;
  },

  startJob: async (id: string | number): Promise<StaffJob> => {
    await apiClient.post(`/staff/jobs/${id}/start`);
    // Backend returns {message}, fetch updated job
    const { data } = await apiClient.get(`/staff/jobs/${id}`);
    return data;
  },

  completeJob: async (id: string | number, payload: CompleteJobInput): Promise<StaffJob> => {
    await apiClient.post(`/staff/jobs/${id}/complete`, payload);
    // Backend returns {message}, fetch updated job
    const { data } = await apiClient.get(`/staff/jobs/${id}`);
    return data;
  },

  transferJob: async (id: string | number, payload: TransferJobInput): Promise<void> => {
    const { data } = await apiClient.post(`/staff/jobs/${id}/transfer`, payload);
    return data;
  },

  // Leave requests
  getLeaveRequests: async (): Promise<LeaveRequest[]> => {
    const { data } = await apiClient.get('/staff/leave-requests');
    return data;
  },

  createLeaveRequest: async (payload: CreateLeaveInput): Promise<LeaveRequest> => {
    const { data } = await apiClient.post('/staff/leave-requests', payload);
    return data;
  },

  cancelLeaveRequest: async (id: string | number): Promise<void> => {
    await apiClient.delete(`/staff/leave-requests/${id}`);
  },

  // Swap requests
  getReceivedSwaps: async (): Promise<SwapRequest[]> => {
    const { data } = await apiClient.get('/staff/swap-requests/received');
    return data;
  },

  getSentSwaps: async (): Promise<SwapRequest[]> => {
    const { data } = await apiClient.get('/staff/swap-requests/sent');
    return data;
  },

  acceptSwap: async (id: string | number): Promise<SwapRequest> => {
    const { data } = await apiClient.post(`/staff/swap-requests/${id}/accept`);
    return data;
  },

  rejectSwap: async (id: string | number): Promise<SwapRequest> => {
    const { data } = await apiClient.post(`/staff/swap-requests/${id}/reject`);
    return data;
  },

  // Salary
  getSalary: async (year: number, month: number): Promise<SalaryReport> => {
    const { data } = await apiClient.get(`/staff/salary/${year}/${month}`);
    return data;
  },
};
