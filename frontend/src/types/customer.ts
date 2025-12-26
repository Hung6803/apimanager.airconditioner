// Customer portal types

// Product types
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  brand?: string;
  model?: string;
  image_url?: string;
  in_stock: boolean;
  warranty_months: number;
}

export type ProductCategory = 'air_conditioner' | 'accessory' | 'part';

export const PRODUCT_CATEGORIES: Record<ProductCategory, string> = {
  air_conditioner: 'Máy lạnh',
  accessory: 'Phụ kiện',
  part: 'Linh kiện',
};

// Service types
export interface Service {
  id: number;
  name: string;
  description: string;
  base_price: number;
  estimated_duration: number; // minutes
  category: ServiceCategory;
}

export type ServiceCategory = 'installation' | 'repair' | 'maintenance' | 'cleaning';

export const SERVICE_CATEGORIES: Record<ServiceCategory, string> = {
  installation: 'Lắp đặt',
  repair: 'Sửa chữa',
  maintenance: 'Bảo trì',
  cleaning: 'Vệ sinh',
};

// Order types
export interface OrderItem {
  id: string;
  type: 'product' | 'service';
  item_name: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export type OrderStatus =
  | 'pending'
  | 'pending_payment'
  | 'confirmed'
  | 'assigned'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Chờ xử lý',
  pending_payment: 'Chờ thanh toán',
  confirmed: 'Đã xác nhận',
  assigned: 'Đã phân công',
  in_progress: 'Đang thực hiện',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  pending_payment: 'bg-orange-100 text-orange-800',
  confirmed: 'bg-blue-100 text-blue-800',
  assigned: 'bg-indigo-100 text-indigo-800',
  in_progress: 'bg-purple-100 text-purple-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export interface Order {
  id: string;
  order_number?: string;
  status: OrderStatus;
  payment_status?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  address: string;
  district?: string;
  city?: string;
  contact_phone?: string;
  preferred_date?: string;
  preferred_time?: PreferredTime | null;
  preferred_time_slot?: PreferredTime | null;
  notes?: string;
  created_at: string;
  updated_at?: string;
  assigned_staff?: {
    id: string | number;
    name: string;
    phone: string;
  };
  scheduled_date?: string;
  completed_at?: string;
}

export type PreferredTime = 'morning' | 'afternoon' | 'evening';

export const PREFERRED_TIME_LABELS: Record<PreferredTime, string> = {
  morning: 'Sáng (8:00 - 12:00)',
  afternoon: 'Chiều (13:00 - 17:00)',
  evening: 'Tối (18:00 - 21:00)',
};

// Create order input
export interface CreateOrderInput {
  items: {
    product_id?: string;
    service_id?: string;
    quantity: number;
    notes?: string;
  }[];
  address: {
    address: string;
    district: string;
    city: string;
    contact_phone: string;
  };
  preferred_date?: string;
  preferred_time_slot?: PreferredTime;
  notes?: string;
}

// Warranty types
export interface Warranty {
  id: number;
  product_name: string;
  product_model?: string;
  order_id: number;
  start_date: string;
  end_date: string;
  duration_months: number;
  is_valid: boolean;
  days_remaining: number;
}

// Customer profile
export interface CustomerProfile {
  id: number;
  phone: string;
  name?: string;
  email?: string;
  addresses: CustomerAddress[];
  created_at: string;
}

export interface CustomerAddress {
  id: number;
  label: string; // e.g., "Nhà", "Công ty"
  address: string;
  is_default: boolean;
}

export interface UpdateProfileInput {
  name?: string;
  email?: string;
}

// Payment types
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'expired';

export interface Payment {
  id: string;
  order_id: number;
  amount: number;
  status: PaymentStatus;
  qr_url?: string;
  transaction_code?: string;
  created_at: string;
  paid_at?: string;
}

export interface CreatePaymentInput {
  order_id: number;
  amount: number;
}
