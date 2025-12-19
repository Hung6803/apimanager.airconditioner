// Payment API client

import { apiClient } from './client';
import type { Payment, CreatePaymentInput } from '@/types/customer';

export const paymentApi = {
  create: async (input: CreatePaymentInput): Promise<Payment> => {
    const { data } = await apiClient.post('/payments/create', input);
    return data;
  },

  getStatus: async (id: string): Promise<Payment> => {
    const { data } = await apiClient.get(`/payments/${id}/status`);
    return data;
  },
};

// Query keys
export const paymentKeys = {
  all: ['payment'] as const,
  status: (id: string) => [...paymentKeys.all, 'status', id] as const,
};
