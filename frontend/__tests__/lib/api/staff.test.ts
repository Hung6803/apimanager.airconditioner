import { describe, it, expect, vi, beforeEach } from 'vitest';
import { staffApi, staffQueryKeys } from '@/lib/api/staff';
import { apiClient } from '@/lib/api/client';

// Mock the apiClient
vi.mock('@/lib/api/client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('staffQueryKeys', () => {
  it('should generate correct query keys', () => {
    expect(staffQueryKeys.all).toEqual(['staff']);
    expect(staffQueryKeys.profile()).toEqual(['staff', 'profile']);
    expect(staffQueryKeys.stats()).toEqual(['staff', 'stats']);
    expect(staffQueryKeys.jobs()).toEqual(['staff', 'jobs', undefined]);
    expect(staffQueryKeys.jobs({ date: '2025-12-19' })).toEqual([
      'staff',
      'jobs',
      { date: '2025-12-19' },
    ]);
    expect(staffQueryKeys.job(1)).toEqual(['staff', 'jobs', 1]);
    expect(staffQueryKeys.leaveRequests()).toEqual(['staff', 'leave-requests']);
    expect(staffQueryKeys.swapsReceived()).toEqual(['staff', 'swaps', 'received']);
    expect(staffQueryKeys.swapsSent()).toEqual(['staff', 'swaps', 'sent']);
    expect(staffQueryKeys.salary(2025, 12)).toEqual(['staff', 'salary', 2025, 12]);
  });
});

describe('staffApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getProfile', () => {
    it('should call correct endpoint', async () => {
      const mockProfile = { id: 1, username: 'staff1' };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockProfile });

      const result = await staffApi.getProfile();

      expect(apiClient.get).toHaveBeenCalledWith('/staff/profile');
      expect(result).toEqual(mockProfile);
    });
  });

  describe('getStats', () => {
    it('should call correct endpoint', async () => {
      const mockStats = { monthly_jobs: 10, monthly_income: 5000000 };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockStats });

      const result = await staffApi.getStats();

      expect(apiClient.get).toHaveBeenCalledWith('/staff/stats');
      expect(result).toEqual(mockStats);
    });
  });

  describe('getJobs', () => {
    it('should call endpoint without params', async () => {
      const mockJobs = [{ id: 1, status: 'assigned' }];
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockJobs });

      const result = await staffApi.getJobs();

      expect(apiClient.get).toHaveBeenCalledWith('/staff/jobs', { params: undefined });
      expect(result).toEqual(mockJobs);
    });

    it('should call endpoint with date param', async () => {
      const mockJobs = [{ id: 1, status: 'assigned' }];
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockJobs });

      const result = await staffApi.getJobs({ date: '2025-12-19' });

      expect(apiClient.get).toHaveBeenCalledWith('/staff/jobs', {
        params: { date: '2025-12-19' },
      });
      expect(result).toEqual(mockJobs);
    });
  });

  describe('getJob', () => {
    it('should call correct endpoint with id', async () => {
      const mockJob = { id: 1, status: 'assigned' };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockJob });

      const result = await staffApi.getJob(1);

      expect(apiClient.get).toHaveBeenCalledWith('/staff/jobs/1');
      expect(result).toEqual(mockJob);
    });
  });

  describe('acceptJob', () => {
    it('should call correct endpoint', async () => {
      const mockJob = { id: 1, status: 'accepted' };
      vi.mocked(apiClient.post).mockResolvedValue({ data: { message: 'Job accepted' } });
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockJob });

      const result = await staffApi.acceptJob(1);

      expect(apiClient.post).toHaveBeenCalledWith('/staff/jobs/1/accept');
      expect(apiClient.get).toHaveBeenCalledWith('/staff/jobs/1');
      expect(result).toEqual(mockJob);
    });
  });

  describe('startJob', () => {
    it('should call correct endpoint', async () => {
      const mockJob = { id: 1, status: 'in_progress' };
      vi.mocked(apiClient.post).mockResolvedValue({ data: { message: 'Job started' } });
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockJob });

      const result = await staffApi.startJob(1);

      expect(apiClient.post).toHaveBeenCalledWith('/staff/jobs/1/start');
      expect(apiClient.get).toHaveBeenCalledWith('/staff/jobs/1');
      expect(result).toEqual(mockJob);
    });
  });

  describe('completeJob', () => {
    it('should call correct endpoint with payload', async () => {
      const mockJob = { id: 1, status: 'completed' };
      const payload = { signature: 'Customer Signature', notes: 'Done' };
      vi.mocked(apiClient.post).mockResolvedValue({ data: { message: 'Job completed' } });
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockJob });

      const result = await staffApi.completeJob(1, payload);

      expect(apiClient.post).toHaveBeenCalledWith('/staff/jobs/1/complete', payload);
      expect(apiClient.get).toHaveBeenCalledWith('/staff/jobs/1');
      expect(result).toEqual(mockJob);
    });
  });

  describe('transferJob', () => {
    it('should call correct endpoint with reason', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({ data: undefined });

      await staffApi.transferJob(1, { reason: 'Cannot attend' });

      expect(apiClient.post).toHaveBeenCalledWith('/staff/jobs/1/transfer', {
        reason: 'Cannot attend',
      });
    });
  });

  describe('getLeaveRequests', () => {
    it('should call correct endpoint', async () => {
      const mockLeaves = [{ id: 1, type: 'annual', status: 'pending' }];
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockLeaves });

      const result = await staffApi.getLeaveRequests();

      expect(apiClient.get).toHaveBeenCalledWith('/staff/leave-requests');
      expect(result).toEqual(mockLeaves);
    });
  });

  describe('createLeaveRequest', () => {
    it('should call correct endpoint with payload', async () => {
      const payload = {
        type: 'annual' as const,
        start_date: '2025-12-25',
        end_date: '2025-12-26',
        reason: 'Holiday vacation',
      };
      const mockLeave = { id: 1, ...payload, status: 'pending' };
      vi.mocked(apiClient.post).mockResolvedValue({ data: mockLeave });

      const result = await staffApi.createLeaveRequest(payload);

      expect(apiClient.post).toHaveBeenCalledWith('/staff/leave-requests', payload);
      expect(result).toEqual(mockLeave);
    });
  });

  describe('cancelLeaveRequest', () => {
    it('should call correct endpoint', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({ data: undefined });

      await staffApi.cancelLeaveRequest(1);

      expect(apiClient.delete).toHaveBeenCalledWith('/staff/leave-requests/1');
    });
  });

  describe('getReceivedSwaps', () => {
    it('should call correct endpoint', async () => {
      const mockSwaps = [{ id: 1, status: 'pending' }];
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockSwaps });

      const result = await staffApi.getReceivedSwaps();

      expect(apiClient.get).toHaveBeenCalledWith('/staff/swap-requests/received');
      expect(result).toEqual(mockSwaps);
    });
  });

  describe('getSentSwaps', () => {
    it('should call correct endpoint', async () => {
      const mockSwaps = [{ id: 1, status: 'pending' }];
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockSwaps });

      const result = await staffApi.getSentSwaps();

      expect(apiClient.get).toHaveBeenCalledWith('/staff/swap-requests/sent');
      expect(result).toEqual(mockSwaps);
    });
  });

  describe('acceptSwap', () => {
    it('should call correct endpoint', async () => {
      const mockSwap = { id: 1, status: 'accepted' };
      vi.mocked(apiClient.post).mockResolvedValue({ data: mockSwap });

      const result = await staffApi.acceptSwap(1);

      expect(apiClient.post).toHaveBeenCalledWith('/staff/swap-requests/1/accept');
      expect(result).toEqual(mockSwap);
    });
  });

  describe('rejectSwap', () => {
    it('should call correct endpoint', async () => {
      const mockSwap = { id: 1, status: 'rejected' };
      vi.mocked(apiClient.post).mockResolvedValue({ data: mockSwap });

      const result = await staffApi.rejectSwap(1);

      expect(apiClient.post).toHaveBeenCalledWith('/staff/swap-requests/1/reject');
      expect(result).toEqual(mockSwap);
    });
  });

  describe('getSalary', () => {
    it('should call correct endpoint with year and month', async () => {
      const mockSalary = { year: 2025, month: 12, total: 10000000 };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockSalary });

      const result = await staffApi.getSalary(2025, 12);

      expect(apiClient.get).toHaveBeenCalledWith('/staff/salary/2025/12');
      expect(result).toEqual(mockSalary);
    });
  });
});
