'use client';

import React, { useState } from 'react';
import { UserSession } from '@/lib/auth/jwt';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { MobileBottomNav } from './MobileBottomNav';

export interface DashboardShellProps {
  user: UserSession;
  locale: 'en' | 'ur';
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({ user, locale, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      <Header
        user={user}
        locale={locale}
        onMenuToggle={() => setSidebarOpen((prev) => !prev)}
      />

      <div className="flex-1 flex w-full max-w-[1600px] mx-auto">
        <Sidebar
          user={user}
          locale={locale}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-12">
          {children}
        </main>
      </div>

      <MobileBottomNav user={user} locale={locale} />
    </div>
  );
};
