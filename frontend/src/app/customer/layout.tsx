import { AuthGuard } from '@/components/auth/auth-guard';
import { Header } from '@/components/shared/header';
import { MobileNav } from '@/components/customer/mobile-nav';

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={['customer']} redirectTo="/customer-login">
      <div className="min-h-screen bg-gray-50 pb-16 md:pb-0">
        <Header title="Dịch vụ điều hòa" />
        <main className="container mx-auto px-4 py-6">
          {children}
        </main>
        <MobileNav />
      </div>
    </AuthGuard>
  );
}
