'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Home, Package, ClipboardList, Shield, User } from 'lucide-react';

const navItems = [
  { href: '/customer', icon: Home, label: 'Trang chủ', exact: true },
  { href: '/customer/services', icon: Package, label: 'Dịch vụ', exact: false },
  { href: '/customer/orders', icon: ClipboardList, label: 'Đơn hàng', exact: false },
  { href: '/customer/warranties', icon: Shield, label: 'Bảo hành', exact: false },
  { href: '/customer/profile', icon: User, label: 'Hồ sơ', exact: false },
];

export function MobileNav() {
  const pathname = usePathname();

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t md:hidden">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center flex-1 h-full transition-colors',
                active
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <item.icon className={cn('h-5 w-5', active && 'text-primary')} />
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
