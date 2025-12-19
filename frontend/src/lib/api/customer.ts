// Customer API client and React Query hooks

import { apiClient } from './client';
import type {
  Product,
  Service,
  Order,
  CreateOrderInput,
  Warranty,
  CustomerProfile,
  UpdateProfileInput,
} from '@/types/customer';

// API functions
export const customerApi = {
  // Catalog - Products
  getProducts: async (params?: {
    search?: string;
    category?: string;
    page?: number;
    page_size?: number;
  }): Promise<Product[]> => {
    const { data } = await apiClient.get('/customer/products', { params });
    return data.items ?? data;
  },

  getProduct: async (id: number): Promise<Product> => {
    const { data } = await apiClient.get(`/customer/products/${id}`);
    return data;
  },

  // Catalog - Services
  getServices: async (): Promise<Service[]> => {
    const { data } = await apiClient.get('/customer/services');
    return data.items ?? data;
  },

  getService: async (id: number): Promise<Service> => {
    const { data } = await apiClient.get(`/customer/services/${id}`);
    return data;
  },

  // Orders
  createOrder: async (orderData: CreateOrderInput): Promise<Order> => {
    const { data } = await apiClient.post('/customer/orders', orderData);
    return data;
  },

  getOrders: async (params?: { limit?: number }): Promise<Order[]> => {
    const { data } = await apiClient.get('/customer/orders', { params });
    return data.items ?? data;
  },

  getOrder: async (id: number | string): Promise<Order> => {
    const { data } = await apiClient.get(`/customer/orders/${id}`);
    return data;
  },

  cancelOrder: async (id: number | string): Promise<Order> => {
    const { data } = await apiClient.post(`/customer/orders/${id}/cancel`);
    return data;
  },

  // Warranties
  getWarranties: async (): Promise<Warranty[]> => {
    const { data } = await apiClient.get('/customer/warranties');
    return data.items ?? data;
  },

  // Profile
  getProfile: async (): Promise<CustomerProfile> => {
    const { data } = await apiClient.get('/customer/profile');
    return data;
  },

  updateProfile: async (profileData: UpdateProfileInput): Promise<CustomerProfile> => {
    const { data } = await apiClient.patch('/customer/profile', profileData);
    return data;
  },
};

// Query keys for cache management
export const customerKeys = {
  all: ['customer'] as const,
  products: () => [...customerKeys.all, 'products'] as const,
  productList: (filters?: { search?: string; category?: string }) =>
    [...customerKeys.products(), 'list', filters] as const,
  productDetail: (id: number) => [...customerKeys.products(), 'detail', id] as const,
  services: () => [...customerKeys.all, 'services'] as const,
  orders: () => [...customerKeys.all, 'orders'] as const,
  orderList: () => [...customerKeys.orders(), 'list'] as const,
  orderDetail: (id: number | string) => [...customerKeys.orders(), 'detail', id] as const,
  recentOrders: () => [...customerKeys.orders(), 'recent'] as const,
  warranties: () => [...customerKeys.all, 'warranties'] as const,
  profile: () => [...customerKeys.all, 'profile'] as const,
};
