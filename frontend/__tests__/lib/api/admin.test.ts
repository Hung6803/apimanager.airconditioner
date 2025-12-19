import { describe, it, expect, vi, beforeEach } from 'vitest';
import { adminApi, adminQueryKeys } from '@/lib/api/admin';
import { apiClient } from '@/lib/api/client';

vi.mock('@/lib/api/client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('Admin API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Query Keys', () => {
    it('should generate correct query keys', () => {
      expect(adminQueryKeys.all).toEqual(['admin']);
      expect(adminQueryKeys.stats()).toEqual(['admin', 'stats']);
      expect(adminQueryKeys.staff()).toEqual(['admin', 'staff', undefined]);
      expect(adminQueryKeys.staff({ status: 'active' })).toEqual([
        'admin',
        'staff',
        { status: 'active' },
      ]);
      expect(adminQueryKeys.jobs()).toEqual(['admin', 'jobs', undefined]);
      expect(adminQueryKeys.suggestions(1)).toEqual(['admin', 'suggestions', 1]);
      expect(adminQueryKeys.leaveRequests()).toEqual(['admin', 'leave', undefined]);
      expect(adminQueryKeys.financeSummary()).toEqual(['admin', 'finance', 'summary', undefined]);
      expect(adminQueryKeys.financeOrders()).toEqual(['admin', 'finance', 'orders', undefined]);
      expect(adminQueryKeys.services()).toEqual(['admin', 'services']);
    });
  });

  describe('getDashboardStats', () => {
    it('should fetch dashboard stats', async () => {
      const mockStats = {
        today_orders: 10,
        unassigned_jobs: 3,
        pending_leaves: 2,
        monthly_revenue: 50000000,
        staff_count: 15,
        completed_jobs_today: 7,
      };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockStats });

      const result = await adminApi.getDashboardStats();

      expect(apiClient.get).toHaveBeenCalledWith('/admin/dashboard/stats');
      expect(result).toEqual(mockStats);
    });
  });

  describe('Staff Management', () => {
    it('should fetch staff list', async () => {
      const mockResponse = { items: [], total: 0 };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      await adminApi.getStaff({ status: 'active' });

      expect(apiClient.get).toHaveBeenCalledWith('/admin/staff', {
        params: { status: 'active' },
      });
    });

    it('should create new staff', async () => {
      const newStaff = {
        username: 'nv001',
        password: 'password123',
        name: 'Nguyen Van A',
        phone: '0901234567',
        skills: [1, 2],
        status: 'active' as const,
        base_salary: 10000000,
      };
      vi.mocked(apiClient.post).mockResolvedValue({ data: { id: 1, ...newStaff } });

      await adminApi.createStaff(newStaff);

      expect(apiClient.post).toHaveBeenCalledWith('/admin/staff', newStaff);
    });

    it('should update staff', async () => {
      const updateData = { name: 'Updated Name' };
      vi.mocked(apiClient.put).mockResolvedValue({ data: { id: 1, ...updateData } });

      await adminApi.updateStaff(1, updateData);

      expect(apiClient.put).toHaveBeenCalledWith('/admin/staff/1', updateData);
    });

    it('should delete staff', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({ data: {} });

      await adminApi.deleteStaff(1);

      expect(apiClient.delete).toHaveBeenCalledWith('/admin/staff/1');
    });
  });

  describe('Job Management', () => {
    it('should fetch jobs list', async () => {
      const mockResponse = { items: [], total: 0 };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      await adminApi.getJobs({ status: 'pending', page: 1, limit: 20 });

      expect(apiClient.get).toHaveBeenCalledWith('/admin/jobs', {
        params: { status: 'pending', page: 1, limit: 20 },
      });
    });

    it('should create new job', async () => {
      const newJob = {
        order_id: 1,
        service_id: 1,
        scheduled_date: '2024-01-15',
        scheduled_time_slot: '08:00-10:00',
      };
      vi.mocked(apiClient.post).mockResolvedValue({ data: { id: 1, ...newJob } });

      await adminApi.createJob(newJob);

      expect(apiClient.post).toHaveBeenCalledWith('/admin/jobs', newJob);
    });

    it('should update job', async () => {
      const updateData = { notes: 'Updated notes' };
      vi.mocked(apiClient.put).mockResolvedValue({ data: { id: 1, ...updateData } });

      await adminApi.updateJob(1, updateData);

      expect(apiClient.put).toHaveBeenCalledWith('/admin/jobs/1', updateData);
    });

    it('should get staff suggestions for job', async () => {
      const mockSuggestions = [
        { staff_id: 1, name: 'NV A', score: 95, reasons: [], warnings: [], jobs_today: 2 },
      ];
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockSuggestions });

      const result = await adminApi.getStaffSuggestions(1);

      expect(apiClient.get).toHaveBeenCalledWith('/admin/jobs/1/suggestions');
      expect(result).toEqual(mockSuggestions);
    });

    it('should assign job to staff', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({ data: { success: true } });

      await adminApi.assignJob(1, 5);

      expect(apiClient.post).toHaveBeenCalledWith('/admin/jobs/1/assign', { staff_id: 5 });
    });

    it('should auto-assign jobs for a date', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({ data: { assigned_count: 5 } });

      const result = await adminApi.autoAssign('2024-01-15');

      expect(apiClient.post).toHaveBeenCalledWith('/admin/scheduling/auto-assign', {
        date: '2024-01-15',
      });
      expect(result).toEqual({ assigned_count: 5 });
    });
  });

  describe('Leave Request Management', () => {
    it('should fetch leave requests', async () => {
      const mockResponse = { items: [], total: 0 };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      await adminApi.getLeaveRequests({ status: 'pending' });

      expect(apiClient.get).toHaveBeenCalledWith('/admin/leave-requests', {
        params: { status: 'pending' },
      });
    });

    it('should approve leave request', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({ data: { success: true } });

      await adminApi.reviewLeave(1, 'approve', 'Approved');

      expect(apiClient.post).toHaveBeenCalledWith('/admin/leave-requests/1/review', {
        action: 'approve',
        note: 'Approved',
      });
    });

    it('should reject leave request', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({ data: { success: true } });

      await adminApi.reviewLeave(1, 'reject', 'Rejected due to workload');

      expect(apiClient.post).toHaveBeenCalledWith('/admin/leave-requests/1/review', {
        action: 'reject',
        note: 'Rejected due to workload',
      });
    });
  });

  describe('Transfer Request Management', () => {
    it('should fetch transfer requests', async () => {
      const mockResponse = { items: [], total: 0 };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      await adminApi.getTransferRequests({ status: 'pending' });

      expect(apiClient.get).toHaveBeenCalledWith('/admin/transfer-requests', {
        params: { status: 'pending' },
      });
    });

    it('should review transfer request', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({ data: { success: true } });

      await adminApi.reviewTransfer(1, 'approve');

      expect(apiClient.post).toHaveBeenCalledWith('/admin/transfer-requests/1/review', {
        action: 'approve',
        new_staff_id: undefined,
      });
    });
  });

  describe('Finance Reports', () => {
    it('should fetch financial summary', async () => {
      const mockSummary = {
        total_revenue: 100000000,
        completed_orders: 50,
        average_order_value: 2000000,
        revenue_change: 15,
        orders_change: 10,
        top_service: 'Bảo trì',
        revenue_by_service: [],
        daily_stats: [],
      };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockSummary });

      await adminApi.getFinancialSummary({
        start_date: '2024-01-01',
        end_date: '2024-01-31',
      });

      expect(apiClient.get).toHaveBeenCalledWith('/admin/finance/summary', {
        params: { start_date: '2024-01-01', end_date: '2024-01-31' },
      });
    });

    it('should fetch finance orders', async () => {
      const mockResponse = { items: [], total: 0 };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      await adminApi.getFinanceOrders({
        start_date: '2024-01-01',
        end_date: '2024-01-31',
      });

      expect(apiClient.get).toHaveBeenCalledWith('/admin/finance/orders', {
        params: { start_date: '2024-01-01', end_date: '2024-01-31' },
      });
    });
  });

  describe('Services', () => {
    it('should fetch services list', async () => {
      const mockServices = [
        { id: 1, name: 'Bảo trì' },
        { id: 2, name: 'Sửa chữa' },
      ];
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockServices });

      const result = await adminApi.getServices();

      expect(apiClient.get).toHaveBeenCalledWith('/admin/services');
      expect(result).toEqual(mockServices);
    });
  });
});
