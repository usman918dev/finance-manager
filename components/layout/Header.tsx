'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LanguageToggle } from './LanguageToggle';
import { UserSession } from '@/lib/auth/jwt';
import { Badge } from '../ui/Badge';

export interface HeaderProps {
  user: UserSession;
  locale: 'en' | 'ur';
  onMenuToggle?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, locale, onMenuToggle }) => {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/signout', { method: 'POST' });
      router.push(`/${locale}/login`);
      router.refresh();
    } catch {
      router.push(`/${locale}/login`);
    }
  };

  const roleLabels = {
    admin: { en: 'Admin', ur: 'ایڈمن' },
    munshi: { en: 'Munshi', ur: 'منشی' },
    salesman: {
      en: user.salesmanType === 'shop' ? 'Shop' : 'Salesman',
      ur: user.salesmanType === 'shop' ? 'دکان' : 'سیلز مین',
    },
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
      {/* Left: Mobile hamburger + Brand */}
      <div className="flex items-center gap-3">
        {onMenuToggle && (
          <button
            onClick={onMenuToggle}
            type="button"
            className="lg:hidden p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
            aria-label="Open navigation"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}

        <Link
          href={`/${locale}/${user.role}/dashboard`}
          className="flex items-center gap-2.5 text-stone-900 group"
        >
          <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center font-bold text-xl shadow-sm shadow-orange-500/30 group-hover:scale-105 transition-transform">
            🥐
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-stone-900 leading-none">
              MyBakery
            </span>
            <span className="text-xs text-orange-600 font-semibold uppercase tracking-wider">
              {locale === 'ur' ? 'بیکری مینجمنٹ' : 'Operations'}
            </span>
          </div>
        </Link>
      </div>

      {/* Right: User info + Language Toggle + Logout */}
      <div className="flex items-center gap-2 sm:gap-3">
        <LanguageToggle currentLocale={locale} />

        <div className="hidden sm:flex items-center gap-2 pl-2 rtl:pl-0 rtl:pr-2 border-l rtl:border-l-0 rtl:border-r border-stone-200">
          <div className="text-right rtl:text-left">
            <div className="font-bold text-stone-900 text-sm leading-tight">{user.name}</div>
            <div className="text-xs text-stone-500">@{user.username}</div>
          </div>
          <Badge variant="brand" size="sm">
            {roleLabels[user.role][locale]}
          </Badge>
        </div>

        <button
          onClick={handleLogout}
          type="button"
          className="h-11 px-3 sm:px-4 rounded-xl text-stone-600 hover:text-red-600 hover:bg-red-50 text-sm font-semibold transition-all duration-150 flex items-center gap-1.5 cursor-pointer"
          title="Log out"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span className="hidden sm:inline">{locale === 'ur' ? 'لاگ آؤٹ' : 'Log Out'}</span>
        </button>
      </div>
    </header>
  );
};
