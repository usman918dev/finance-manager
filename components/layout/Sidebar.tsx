'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserSession } from '@/lib/auth/jwt';

export interface SidebarProps {
  user: UserSession;
  locale: 'en' | 'ur';
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ user, locale, isOpen = false, onClose }) => {
  const pathname = usePathname();

  interface NavItem {
    href: string;
    labelEn: string;
    labelUr: string;
    icon: string;
    badge?: string;
  }

  const munshiLinks: NavItem[] = [
    { href: `/${locale}/munshi/dashboard`, labelEn: 'Dashboard', labelUr: 'ڈیش بورڈ', icon: '📊' },
    { href: `/${locale}/munshi/production-entry`, labelEn: 'Production Entry', labelUr: 'پیداواری اندراج', icon: '📥' },
    { href: `/${locale}/munshi/dispatch`, labelEn: 'Dispatch Goods', labelUr: 'روانگی مال', icon: '🚚' },
    { href: `/${locale}/munshi/payments`, labelEn: 'Record Payment', labelUr: 'ادائیگی اندراج', icon: '💰' },
    { href: `/${locale}/munshi/history`, labelEn: 'My Activity History', labelUr: 'میرا ریکارڈ', icon: '📜' },
    { href: `/${locale}/munshi/inventory`, labelEn: 'Inventory View', labelUr: 'اسٹاک جائزہ', icon: '📦' },
  ];

  const salesmanLinks: NavItem[] = [
    { href: `/${locale}/salesman/dashboard`, labelEn: 'My Dashboard', labelUr: 'میرا ڈیش بورڈ', icon: '🏠' },
    { href: `/${locale}/salesman/my-ledger`, labelEn: 'My Ledger', labelUr: 'میرا کھاتہ', icon: '📒' },
    { href: `/${locale}/salesman/my-dispatches`, labelEn: 'My Dispatches', labelUr: 'میری روانگیاں', icon: '📦' },
    ...(user.salesmanType === 'shop'
      ? [{ href: `/${locale}/salesman/daily-cash`, labelEn: 'Daily Cash Log', labelUr: 'روزانہ کیش اندراج', icon: '🏪' }]
      : []),
  ];

  const adminLinks: NavItem[] = [
    { href: `/${locale}/admin/dashboard`, labelEn: 'Dashboard', labelUr: 'ڈیش بورڈ', icon: '📊' },
    { href: `/${locale}/admin/analytics`, labelEn: 'Analytics', labelUr: 'تجزیات', icon: '📈' },
    { href: `/${locale}/admin/reports`, labelEn: 'Month-End Report', labelUr: 'ماہانہ رپورٹ', icon: '📑' },
    { href: `/${locale}/admin/ledgers`, labelEn: 'All Ledgers', labelUr: 'تمام کھاتے', icon: '📒' },
    { href: `/${locale}/admin/products`, labelEn: 'Products', labelUr: 'مصنوعات', icon: '🥐' },
    { href: `/${locale}/admin/users`, labelEn: 'Users', labelUr: 'صارفین', icon: '👥' },
  ];

  const navItems =
    user.role === 'admin'
      ? adminLinks
      : user.role === 'munshi'
      ? munshiLinks
      : salesmanLinks;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-stone-900/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 lg:top-20 z-40 h-screen lg:h-[calc(100vh-5rem)] w-72 bg-white border-r rtl:border-r-0 rtl:border-l border-stone-200/80 p-5 flex flex-col justify-between transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 rtl:translate-x-full lg:rtl:translate-x-0'
        }`}
      >
        <div className="space-y-6">
          {/* Mobile close button */}
          <div className="flex items-center justify-between lg:hidden pb-3 border-b border-stone-200">
            <span className="font-bold text-stone-900 text-lg">Menu</span>
            <button
              onClick={onClose}
              className="p-2 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100"
            >
              ✕
            </button>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3.5 px-4 h-13 rounded-2xl text-base font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/20'
                      : 'text-stone-600 hover:text-stone-950 hover:bg-stone-100'
                  }`}
                >
                  <span className="text-xl shrink-0">{item.icon}</span>
                  <span className="truncate">
                    {locale === 'ur' ? item.labelUr : item.labelEn}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer info in sidebar */}
        <div className="pt-4 border-t border-stone-200/60">
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/60 text-xs text-stone-500 flex items-center justify-between">
            <span>Enterprise PWA</span>
            <span className="font-bold text-orange-600">v2.0</span>
          </div>
        </div>
      </aside>
    </>
  );
};
