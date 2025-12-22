'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { customerApi, customerKeys } from '@/lib/api/customer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LoadingSpinner } from '@/components/shared/loading';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatCurrency } from '@/lib/utils';
import type { Product, Service, PreferredTime, CreateOrderInput } from '@/types/customer';
import { PREFERRED_TIME_LABELS } from '@/types/customer';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react';

// Order item type
interface CartItem {
  type: 'product' | 'service';
  id: number;
  name: string;
  price: number;
  quantity: number;
}

// Form schema
const phoneRegex = /^0\d{9}$/;

const orderSchema = z.object({
  address: z.string().min(10, 'Địa chỉ phải có ít nhất 10 ký tự'),
  district: z.string().min(2, 'Vui lòng nhập quận/huyện'),
  city: z.string().min(2, 'Vui lòng nhập tỉnh/thành phố'),
  contact_phone: z
    .string()
    .regex(phoneRegex, 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0'),
  preferred_date: z.string().min(1, 'Vui lòng chọn ngày'),
  preferred_time: z.enum(['morning', 'afternoon', 'evening'], {
    message: 'Vui lòng chọn khung giờ',
  }),
  notes: z.string().optional(),
});

type OrderFormData = z.infer<typeof orderSchema>;

// Step indicator component
function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-6">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className="flex items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              i + 1 <= current
                ? 'bg-primary text-primary-foreground'
                : 'bg-gray-200 text-gray-500'
            }`}
          >
            {i + 1 < current ? <Check className="h-4 w-4" /> : i + 1}
          </div>
          {i < total - 1 && (
            <div
              className={`w-8 h-0.5 mx-1 ${
                i + 1 < current ? 'bg-primary' : 'bg-gray-200'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function NewOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedService = searchParams.get('service');
  const preselectedProduct = searchParams.get('product');

  const [step, setStep] = useState(1);
  const [cart, setCart] = useState<CartItem[]>([]);

  // Fetch products and services
  const { data: products } = useQuery({
    queryKey: customerKeys.products(),
    queryFn: () => customerApi.getProducts(),
  });

  const { data: services } = useQuery({
    queryKey: customerKeys.services(),
    queryFn: customerApi.getServices,
  });

  // Initialize cart from URL params
  useState(() => {
    if (preselectedService && services) {
      const service = services.find((s) => s.id === Number(preselectedService));
      if (service) {
        setCart([
          {
            type: 'service',
            id: service.id,
            name: service.name,
            price: service.base_price,
            quantity: 1,
          },
        ]);
      }
    }
    if (preselectedProduct && products) {
      const product = products.find((p) => p.id === Number(preselectedProduct));
      if (product) {
        setCart([
          {
            type: 'product',
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
          },
        ]);
      }
    }
  });

  // Form
  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      address: '',
      district: '',
      city: '',
      contact_phone: '',
      preferred_date: '',
      preferred_time: undefined,
      notes: '',
    },
  });

  // Create order mutation
  const createOrder = useMutation({
    mutationFn: (data: CreateOrderInput) => customerApi.createOrder(data),
    onSuccess: (order) => {
      toast.success('Đặt hàng thành công!');
      router.push(`/customer/orders/${order.id}`);
    },
    onError: () => {
      toast.error('Không thể tạo đơn hàng. Vui lòng thử lại.');
    },
  });

  // Cart operations
  const addToCart = (item: Product | Service, type: 'product' | 'service') => {
    const price = type === 'product' ? (item as Product).price : (item as Service).base_price;
    setCart((prev) => {
      const existing = prev.find((i) => i.type === type && i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.type === type && i.id === item.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { type, id: item.id, name: item.name, price, quantity: 1 }];
    });
  };

  const updateQuantity = (type: 'product' | 'service', id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.type === type && item.id === id
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (type: 'product' | 'service', id: number) => {
    setCart((prev) => prev.filter((item) => !(item.type === type && item.id === id)));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Navigation
  const canProceedToStep2 = cart.length > 0;
  const canProceedToStep3 = form.formState.isValid;

  const handleNext = () => {
    if (step === 2) {
      form.trigger().then((isValid) => {
        if (isValid) setStep(3);
      });
    } else {
      setStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setStep((prev) => prev - 1);
  };

  const handleSubmit = () => {
    const formData = form.getValues();
    createOrder.mutate({
      items: cart.map((item) => ({
        product_id: item.type === 'product' ? String(item.id) : undefined,
        service_id: item.type === 'service' ? String(item.id) : undefined,
        quantity: item.quantity,
        notes: '',
      })),
      address: {
        address: formData.address,
        district: formData.district,
        city: formData.city,
        contact_phone: formData.contact_phone,
      },
      preferred_date: formData.preferred_date,
      preferred_time_slot: formData.preferred_time as PreferredTime,
      notes: formData.notes,
    });
  };

  // Get minimum date (tomorrow)
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split('T')[0];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">Đặt hàng mới</h1>
      </div>

      <StepIndicator current={step} total={3} />

      {/* Step 1: Select Items */}
      {step === 1 && (
        <div className="space-y-4">
          {/* Services */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Dịch vụ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {services?.map((service) => {
                const inCart = cart.find(
                  (i) => i.type === 'service' && i.id === service.id
                );
                return (
                  <div
                    key={service.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{service.name}</p>
                      <p className="text-sm text-primary">
                        {formatCurrency(service.base_price)}
                      </p>
                    </div>
                    {inCart ? (
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity('service', service.id, -1)}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center">{inCart.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity('service', service.id, 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => addToCart(service, 'service')}
                      >
                        Thêm
                      </Button>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Products */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Sản phẩm</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {products?.slice(0, 5).map((product) => {
                const inCart = cart.find(
                  (i) => i.type === 'product' && i.id === product.id
                );
                return (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-primary">
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                    {inCart ? (
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity('product', product.id, -1)}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center">{inCart.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity('product', product.id, 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => addToCart(product, 'product')}
                        disabled={!product.in_stock}
                      >
                        {product.in_stock ? 'Thêm' : 'Hết hàng'}
                      </Button>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Cart summary */}
          {cart.length > 0 && (
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {cart.reduce((sum, i) => sum + i.quantity, 0)} sản phẩm/dịch vụ
                    </p>
                    <p className="text-lg font-bold text-primary">
                      {formatCurrency(cartTotal)}
                    </p>
                  </div>
                  <Button onClick={handleNext}>
                    Tiếp theo
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Step 2: Delivery Details */}
      {step === 2 && (
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Thông tin giao hàng</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form className="space-y-4">
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Địa chỉ</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Nhập địa chỉ đầy đủ..."
                            className="min-h-[80px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="district"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quận/Huyện</FormLabel>
                        <FormControl>
                          <Input placeholder="Ví dụ: Quận 1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tỉnh/Thành phố</FormLabel>
                        <FormControl>
                          <Input placeholder="Ví dụ: TP. Hồ Chí Minh" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="contact_phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Số điện thoại liên hệ</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="0912345678"
                            inputMode="numeric"
                            maxLength={10}
                            {...field}
                            onChange={(e) => {
                              const numeric = e.target.value.replace(/\D/g, '').slice(0, 10);
                              field.onChange(numeric);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="preferred_date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ngày mong muốn</FormLabel>
                        <FormControl>
                          <Input type="date" min={minDateStr} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="preferred_time"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Khung giờ</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Chọn khung giờ" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {(Object.entries(PREFERRED_TIME_LABELS) as [PreferredTime, string][]).map(
                              ([value, label]) => (
                                <SelectItem key={value} value={value}>
                                  {label}
                                </SelectItem>
                              )
                            )}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ghi chú (tùy chọn)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Ghi chú thêm cho đơn hàng..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Quay lại
            </Button>
            <Button className="flex-1" onClick={handleNext}>
              Tiếp theo
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <div className="space-y-4">
          {/* Cart Items */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Đơn hàng của bạn</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {cart.map((item) => (
                <div
                  key={`${item.type}-${item.id}`}
                  className="flex items-center justify-between"
                >
                  <div className="flex-1">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.type === 'product' ? 'Sản phẩm' : 'Dịch vụ'} x
                      {item.quantity}
                    </p>
                  </div>
                  <p className="font-medium">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              ))}
              <div className="border-t pt-3 flex justify-between font-bold text-lg">
                <span>Tổng cộng</span>
                <span className="text-primary">{formatCurrency(cartTotal)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Thông tin giao hàng</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <span className="text-muted-foreground">Địa chỉ:</span>{' '}
                {form.getValues('address')}
              </p>
              <p>
                <span className="text-muted-foreground">Quận/Huyện:</span>{' '}
                {form.getValues('district')}
              </p>
              <p>
                <span className="text-muted-foreground">Tỉnh/Thành phố:</span>{' '}
                {form.getValues('city')}
              </p>
              <p>
                <span className="text-muted-foreground">SĐT liên hệ:</span>{' '}
                {form.getValues('contact_phone')}
              </p>
              <p>
                <span className="text-muted-foreground">Ngày:</span>{' '}
                {form.getValues('preferred_date')}
              </p>
              <p>
                <span className="text-muted-foreground">Khung giờ:</span>{' '}
                {form.getValues('preferred_time')
                  ? PREFERRED_TIME_LABELS[form.getValues('preferred_time') as PreferredTime]
                  : 'Chưa chọn'}
              </p>
              {form.getValues('notes') && (
                <p>
                  <span className="text-muted-foreground">Ghi chú:</span>{' '}
                  {form.getValues('notes')}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Quay lại
            </Button>
            <Button
              className="flex-1"
              onClick={handleSubmit}
              disabled={createOrder.isPending}
            >
              {createOrder.isPending ? (
                <>
                  <LoadingSpinner className="mr-2" />
                  Đang đặt...
                </>
              ) : (
                <>
                  Xác nhận đặt hàng
                  <Check className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function NewOrderPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <NewOrderContent />
    </Suspense>
  );
}
