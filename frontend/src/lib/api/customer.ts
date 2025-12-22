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
  PreferredTime,
  OrderItem,
} from '@/types/customer';

const toNumber = (value: unknown): number => {
  if (value === null || value === undefined) return 0;
  const num = Number(value);
  return Number.isNaN(num) ? 0 : num;
};

const mapOrderItem = (item: any): OrderItem => {
  const type: 'product' | 'service' = item?.product_name ? 'product' : 'service';
  const quantity = Number(item?.quantity) || 0;
  const unitPrice = toNumber(item?.unit_price);
  const total = toNumber(item?.total_price);

  return {
    id: String(item?.id ?? ''),
    type,
    item_name: item?.product_name ?? item?.service_name ?? 'Hạng mục',
    quantity,
    unit_price: unitPrice,
    total: total || unitPrice * quantity,
  };
};

const mapOrder = (order: any): Order => {
  const timeSlot = (order?.preferred_time_slot ||
    order?.preferred_time ||
    null) as PreferredTime | null;

  return {
    id: String(order?.id ?? ''),
    order_number: order?.order_number,
    status: order?.status,
    payment_status: order?.payment_status,
    items: Array.isArray(order?.items) ? order.items.map(mapOrderItem) : [],
    subtotal: toNumber(order?.subtotal),
    discount: toNumber(order?.discount),
    total: toNumber(order?.total),
    address: order?.address ?? '',
    district: order?.district,
    city: order?.city,
    contact_phone: order?.contact_phone,
    preferred_date: order?.preferred_date,
    preferred_time: timeSlot,
    preferred_time_slot: timeSlot,
    notes: order?.notes,
    created_at: order?.created_at ?? '',
    updated_at: order?.updated_at,
    assigned_staff: order?.assigned_staff,
    scheduled_date: order?.scheduled_date,
    completed_at: order?.completed_at,
  };
};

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
    return mapOrder(data);
  },

  getOrders: async (params?: { limit?: number }): Promise<Order[]> => {
    const { data } = await apiClient.get('/customer/orders', { params });
    const payload = data.items ?? data;
    return Array.isArray(payload) ? payload.map(mapOrder) : [];
  },

  getOrder: async (id: number | string): Promise<Order> => {
    const { data } = await apiClient.get(`/customer/orders/${id}`);
    return mapOrder(data);
  },

  cancelOrder: async (id: number | string): Promise<Order> => {
    await apiClient.post(`/customer/orders/${id}/cancel`);
    // Backend returns {message}, fetch updated order
    const { data } = await apiClient.get(`/customer/orders/${id}`);
    return mapOrder(data);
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
