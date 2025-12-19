'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Briefcase, Calendar, ArrowRightLeft, DollarSign, User } from 'lucide-react';

const navItems = [
  { href: '/staff', icon: Briefcase, label: 'Công việc', exact: true },
  { href: '/staff/jobs', icon: Calendar, label: 'Lịch', exact: false },
  { href: '/staff/swaps', icon: ArrowRightLeft, label: 'Đổi ca', exact: false },
  { href: '/staff/salary', icon: DollarSign, label: 'Lương', exact: false },
  { href: '/staff/leave', icon: User, label: 'Nghỉ phép', exact: false },
];

export function StaffMobileNav() {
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
