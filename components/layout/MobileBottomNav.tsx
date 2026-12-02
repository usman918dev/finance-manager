'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserSession } from '@/lib/auth/jwt';

export const MobileBottomNav: React.FC<{ user: UserSession; locale: 'en' | 'ur' }> = ({
  user,
  locale,
}) => {
  const pathname = usePathname();

  if (user.role !== 'salesman') return null;

  const items = [
    { href: `/${locale}/salesman/dashboard`, labelEn: 'Dashboard', labelUr: 'ڈیش بورڈ', icon: '🏠' },
    { href: `/${locale}/salesman/my-ledger`, labelEn: 'Ledger', labelUr: 'کھاتہ', icon: '📒' },
    { href: `/${locale}/salesman/my-dispatches`, labelEn: 'Dispatches', labelUr: 'روانگیاں', icon: '📦' },
    ...(user.salesmanType === 'shop'
      ? [{ href: `/${locale}/salesman/daily-cash`, labelEn: 'Daily Cash', labelUr: 'کیش', icon: '🏪' }]
      : []),
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/80 px-2 py-1 shadow-lg flex items-center justify-around h-16">
      {items.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-all ${
              isActive ? 'text-orange-600 font-bold' : 'text-stone-500 hover:text-stone-900 font-medium'
            }`}
          >
            <span className="text-xl leading-tight">{item.icon}</span>
            <span className="text-xs tracking-tight">
              {locale === 'ur' ? item.labelUr : item.labelEn}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};
