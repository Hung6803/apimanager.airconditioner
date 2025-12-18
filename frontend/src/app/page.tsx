'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingScreen } from '@/components/shared/loading';
import { AirVent, User, Briefcase } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  // Redirect authenticated users to their portal
  useEffect(() => {
    if (isAuthenticated && user) {
      const redirectMap = {
        customer: '/customer',
        staff: '/staff',
        admin: '/admin',
      };
      router.push(redirectMap[user.role] || '/');
    }
  }, [isAuthenticated, user, router]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  // Show landing page for non-authenticated users
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Hero */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center space-y-6 mb-12">
          <div className="flex justify-center">
            <div className="rounded-full bg-blue-100 p-4">
              <AirVent className="h-12 w-12 text-blue-600" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900">
            Dịch vụ Điều hòa
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Hệ thống quản lý dịch vụ lắp đặt, bảo trì và sửa chữa điều hòa không khí
          </p>
        </div>

        {/* Login Options */}
        <div className="grid gap-6 md:grid-cols-2 max-w-2xl mx-auto">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-green-100 p-2">
                  <User className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <CardTitle>Khách hàng</CardTitle>
                  <CardDescription>Đặt dịch vụ, theo dõi đơn hàng</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Link href="/customer-login">
                <Button className="w-full" size="lg">
                  Đăng nhập bằng OTP
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-100 p-2">
                  <Briefcase className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle>Nhân viên & Quản trị</CardTitle>
                  <CardDescription>Quản lý công việc, báo cáo</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Link href="/login">
                <Button className="w-full" variant="outline" size="lg">
                  Đăng nhập hệ thống
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
