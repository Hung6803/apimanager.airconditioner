import { http, HttpResponse } from 'msw';

const API_BASE = 'http://localhost:8000/api/v1';

export const handlers = [
  // Auth
  http.post(`${API_BASE}/auth/otp/send`, () => {
    return HttpResponse.json({ success: true, message: 'OTP sent' });
  }),

  http.post(`${API_BASE}/auth/otp/verify`, () => {
    return HttpResponse.json({
      tokens: { access: 'mock-access-token', refresh: 'mock-refresh-token' },
      user: { id: 1, name: 'Test Customer', phone: '0901234567', role: 'customer' },
    });
  }),

  http.post(`${API_BASE}/auth/login`, () => {
    return HttpResponse.json({
      tokens: { access: 'mock-access-token', refresh: 'mock-refresh-token' },
      user: { id: 1, username: 'staff1', name: 'Test Staff', role: 'staff' },
    });
  }),

  http.post(`${API_BASE}/auth/refresh`, () => {
    return HttpResponse.json({
      access: 'new-access-token',
      refresh: 'new-refresh-token',
    });
  }),

  // Customer endpoints
  http.get(`${API_BASE}/customer/products`, () => {
    return HttpResponse.json([
      { id: 1, name: 'Máy lạnh Daikin 1HP', price: 8000000, category: 'may_lanh' },
      { id: 2, name: 'Máy lạnh Panasonic 1.5HP', price: 10000000, category: 'may_lanh' },
    ]);
  }),

  http.get(`${API_BASE}/customer/services`, () => {
    return HttpResponse.json([
      { id: 1, name: 'Lắp đặt máy lạnh', base_price: 500000 },
      { id: 2, name: 'Bảo trì định kỳ', base_price: 200000 },
      { id: 3, name: 'Sửa chữa', base_price: 300000 },
    ]);
  }),

  http.get(`${API_BASE}/customer/orders`, () => {
    return HttpResponse.json([
      {
        id: 1,
        status: 'pending',
        total: 500000,
        service_name: 'Lắp đặt máy lạnh',
        created_at: '2024-12-18T10:00:00Z',
      },
      {
        id: 2,
        status: 'completed',
        total: 200000,
        service_name: 'Bảo trì định kỳ',
        created_at: '2024-12-15T14:30:00Z',
      },
    ]);
  }),

  http.get(`${API_BASE}/customer/orders/:id`, ({ params }) => {
    return HttpResponse.json({
      id: Number(params.id),
      status: 'pending',
      total: 500000,
      service_name: 'Lắp đặt máy lạnh',
      address: '123 Nguyen Hue, Q1, HCM',
      scheduled_date: '2024-12-20',
      scheduled_time: 'morning',
      created_at: '2024-12-18T10:00:00Z',
    });
  }),

  http.post(`${API_BASE}/customer/orders`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({
      id: 3,
      ...body,
      status: 'pending',
      created_at: new Date().toISOString(),
    });
  }),

  // Staff endpoints
  http.get(`${API_BASE}/staff/jobs`, () => {
    return HttpResponse.json([
      {
        id: 1,
        status: 'assigned',
        service_name: 'Lắp đặt máy lạnh',
        customer_name: 'Nguyen Van A',
        scheduled_date: '2024-12-19',
        scheduled_time_slot: 'Sáng (8h-12h)',
      },
    ]);
  }),

  http.get(`${API_BASE}/staff/jobs/:id`, ({ params }) => {
    return HttpResponse.json({
      id: Number(params.id),
      status: 'assigned',
      service_name: 'Lắp đặt máy lạnh',
      customer_name: 'Nguyen Van A',
      customer_phone: '0901234567',
      address: '123 Nguyen Hue, Q1, HCM',
      scheduled_date: '2024-12-19',
      scheduled_time_slot: 'Sáng (8h-12h)',
    });
  }),

  http.post(`${API_BASE}/staff/jobs/:id/accept`, ({ params }) => {
    return HttpResponse.json({ id: Number(params.id), status: 'accepted' });
  }),

  http.post(`${API_BASE}/staff/jobs/:id/start`, ({ params }) => {
    return HttpResponse.json({ id: Number(params.id), status: 'in_progress' });
  }),

  http.post(`${API_BASE}/staff/jobs/:id/complete`, ({ params }) => {
    return HttpResponse.json({ id: Number(params.id), status: 'completed' });
  }),

  http.get(`${API_BASE}/staff/leave-requests`, () => {
    return HttpResponse.json([]);
  }),

  http.get(`${API_BASE}/staff/salary`, () => {
    return HttpResponse.json({
      month: 12,
      year: 2024,
      base_salary: 10000000,
      bonus: 500000,
      deductions: 0,
      total: 10500000,
    });
  }),

  // Admin endpoints
  http.get(`${API_BASE}/admin/dashboard/stats`, () => {
    return HttpResponse.json({
      jobs_pending: 3,
      jobs_today: 7,
      orders_pending: 5,
      orders_this_week: 10,
      staff_available: 12,
      staff_total: 15,
      leave_requests_pending: 2,
    });
  }),

  http.get(`${API_BASE}/admin/staff`, () => {
    return HttpResponse.json({
      items: [
        {
          id: 1,
          username: 'nv001',
          name: 'Nguyen Van A',
          phone: '0901234567',
          skills: [{ id: 1, name: 'Lắp đặt' }],
          status: 'active',
          base_salary: 10000000,
        },
      ],
      total: 1,
    });
  }),

  http.get(`${API_BASE}/admin/jobs`, () => {
    return HttpResponse.json({
      items: [
        {
          id: 1,
          status: 'pending',
          service_name: 'Lắp đặt máy lạnh',
          customer_name: 'Nguyen Van A',
          scheduled_date: '2024-12-19',
          scheduled_time_slot: 'Sáng (8h-12h)',
        },
      ],
      total: 1,
    });
  }),

  http.get(`${API_BASE}/admin/leave-requests`, () => {
    return HttpResponse.json({ items: [], total: 0 });
  }),

  http.get(`${API_BASE}/admin/services`, () => {
    return HttpResponse.json([
      { id: 1, name: 'Lắp đặt máy lạnh' },
      { id: 2, name: 'Bảo trì định kỳ' },
      { id: 3, name: 'Sửa chữa' },
    ]);
  }),

  http.get(`${API_BASE}/admin/finance/summary`, () => {
    return HttpResponse.json({
      total_revenue: 100000000,
      completed_orders: 50,
      average_order_value: 2000000,
      revenue_change: 15,
      orders_change: 10,
      top_service: 'Bảo trì',
      revenue_by_service: [
        { service_name: 'Bảo trì', revenue: 40000000 },
        { service_name: 'Lắp đặt', revenue: 35000000 },
      ],
      daily_stats: [
        { date: '2024-12-18', revenue: 5000000, orders: 5 },
        { date: '2024-12-17', revenue: 4500000, orders: 4 },
      ],
    });
  }),

  http.get(`${API_BASE}/admin/finance/orders`, () => {
    return HttpResponse.json({
      items: [
        {
          id: 1,
          customer_name: 'Nguyen Van A',
          service_name: 'Bảo trì',
          total: 200000,
          status: 'completed',
          completed_at: '2024-12-18T15:00:00Z',
        },
      ],
      total: 1,
    });
  }),
];
