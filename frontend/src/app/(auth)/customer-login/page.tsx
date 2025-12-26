'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { LoadingSpinner } from '@/components/shared/loading';
import { authApi } from '@/lib/api/auth';
import { useAuth } from '@/lib/auth/context';
import { getErrorMessage } from '@/lib/api/client';
import { toast } from 'sonner';
import { ArrowLeft, Phone, KeyRound } from 'lucide-react';

// OTP resend cooldown in seconds
const OTP_COOLDOWN_SECONDS = 60;

// Phone schema for Vietnamese numbers
const phoneSchema = z.object({
  phone: z.string()
    .min(10, 'Số điện thoại phải có ít nhất 10 số')
    .max(11, 'Số điện thoại không hợp lệ')
    .regex(/^0\d{9,10}$/, 'Số điện thoại không hợp lệ'),
});

// OTP schema
const otpSchema = z.object({
  code: z.string()
    .length(6, 'Mã OTP phải có 6 chữ số')
    .regex(/^\d{6}$/, 'Mã OTP chỉ chứa số'),
});

type PhoneFormData = z.infer<typeof phoneSchema>;
type OTPFormData = z.infer<typeof otpSchema>;

export default function CustomerLoginPage() {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const { login } = useAuth();

  // Cooldown timer effect
  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setTimeout(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [cooldown]);

  // Phone form
  const phoneForm = useForm<PhoneFormData>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: '' },
  });

  // OTP form
  const otpForm = useForm<OTPFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: { code: '' },
  });

  // Send OTP mutation
  const sendOtpMutation = useMutation({
    mutationFn: authApi.sendOtp,
    onSuccess: () => {
      toast.success('Đã gửi mã OTP');
      setStep('otp');
      setCooldown(OTP_COOLDOWN_SECONDS);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  // Verify OTP mutation
  const verifyOtpMutation = useMutation({
    mutationFn: authApi.verifyOtp,
    onSuccess: async (data) => {
      toast.success('Đăng nhập thành công');
      await login({ access: data.access, refresh: data.refresh }, 'customer');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const onPhoneSubmit = (data: PhoneFormData) => {
    setPhone(data.phone);
    sendOtpMutation.mutate({ phone: data.phone });
  };

  const onOTPSubmit = (data: OTPFormData) => {
    verifyOtpMutation.mutate({ phone, code: data.code });
  };

  const handleBack = () => {
    setStep('phone');
    otpForm.reset();
    setCooldown(0);
  };

  const handleResendOTP = useCallback(() => {
    if (cooldown > 0 || sendOtpMutation.isPending) return;
    sendOtpMutation.mutate({ phone });
  }, [cooldown, sendOtpMutation, phone]);

  const isResendDisabled = cooldown > 0 || sendOtpMutation.isPending;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl text-center">
            {step === 'phone' ? 'Đăng nhập' : 'Xác thực OTP'}
          </CardTitle>
          <CardDescription className="text-center">
            {step === 'phone'
              ? 'Nhập số điện thoại để nhận mã OTP'
              : `Nhập mã OTP đã gửi đến ${phone}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 'phone' ? (
            <Form {...phoneForm}>
              <form onSubmit={phoneForm.handleSubmit(onPhoneSubmit)} className="space-y-4">
                <FormField
                  control={phoneForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Số điện thoại</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="0901234567"
                            className="pl-10"
                            inputMode="numeric"
                            {...field}
                            onChange={(e) => {
                              // Only allow digits
                              const value = e.target.value.replace(/\D/g, '');
                              field.onChange(value);
                            }}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full"
                  disabled={sendOtpMutation.isPending}
                >
                  {sendOtpMutation.isPending ? (
                    <>
                      <LoadingSpinner className="mr-2" />
                      Đang gửi...
                    </>
                  ) : (
                    'Gửi mã OTP'
                  )}
                </Button>
              </form>
            </Form>
          ) : (
            <Form {...otpForm}>
              <form onSubmit={otpForm.handleSubmit(onOTPSubmit)} className="space-y-4">
                <FormField
                  control={otpForm.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mã OTP</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <KeyRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="123456"
                            className="pl-10 text-center text-lg tracking-widest"
                            maxLength={6}
                            inputMode="numeric"
                            {...field}
                            onChange={(e) => {
                              // Only allow digits
                              const value = e.target.value.replace(/\D/g, '');
                              otpForm.setValue('code', value, {
                                shouldValidate: true,
                                shouldDirty: true,
                              });
                            }}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full"
                  disabled={verifyOtpMutation.isPending}
                >
                  {verifyOtpMutation.isPending ? (
                    <>
                      <LoadingSpinner className="mr-2" />
                      Đang xác thực...
                    </>
                  ) : (
                    'Xác nhận'
                  )}
                </Button>
                <div className="flex items-center justify-between text-sm">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleBack}
                    className="text-muted-foreground"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Quay lại
                  </Button>
                  <Button
                    type="button"
                    variant="link"
                    onClick={handleResendOTP}
                    disabled={isResendDisabled}
                    className="text-primary"
                  >
                    {cooldown > 0
                      ? `Gửi lại (${cooldown}s)`
                      : 'Gửi lại mã'}
                  </Button>
                </div>
              </form>
            </Form>
          )}

          <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">Nhân viên? </span>
            <Link href="/login" className="text-primary hover:underline">
              Đăng nhập tại đây
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
