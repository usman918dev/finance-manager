'use client';

import React, { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { LanguageToggle } from '@/components/layout/LanguageToggle';
import { useToast } from '@/components/ui/Toast';

export default function LoginPage() {
  const t = useTranslations('auth');
  const tCommon = useTranslations('common');
  const params = useParams();
  const locale = (params?.locale as 'en' | 'ur') || 'en';
  const router = useRouter();
  const toast = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!username.trim() || !password) {
      setErrorMsg(locale === 'ur' ? 'برائے مہربانی صارف نام اور پاس ورڈ درج کریں' : 'Please enter username and password');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || t('invalidCredentials'));
        toast.error(data.error || t('invalidCredentials'));
        setIsLoading(false);
        return;
      }

      toast.success(t('loginSuccess'));

      // Check callbackUrl or route by role
      const searchParams = new URLSearchParams(window.location.search);
      const callback = searchParams.get('callbackUrl');

      if (callback && !callback.includes('/login')) {
        window.location.href = callback;
      } else {
        const userRole = data.user.role;
        const targetRoute = userRole === 'admin' ? 'admin' : userRole === 'munshi' ? 'munshi' : 'salesman';
        window.location.href = `/${locale}/${targetRoute}/dashboard`;
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error');
      toast.error('Connection error');
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Bar with Language Toggle */}
      <div className="flex items-center justify-between max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🥐</span>
          <span className="font-extrabold text-xl text-stone-900 tracking-tight">MyBakery</span>
        </div>
        <LanguageToggle currentLocale={locale} />
      </div>

      {/* Main Login Card */}
      <div className="w-full max-w-md mx-auto my-8">
        <div className="bg-white rounded-3xl p-7 sm:p-9 shadow-lg border border-stone-200/80 animate-scale-in">
          {/* Logo & Heading */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-orange-500 rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-md shadow-orange-500/30 mb-4">
              🥐
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
              {t('loginTitle')}
            </h1>
            <p className="text-stone-500 text-sm sm:text-base mt-1.5">
              {t('loginSubtitle')}
            </p>
          </div>

          {errorMsg && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium text-center">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <Input
              label={t('username')}
              placeholder={t('usernamePlaceholder')}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              prefixElement={<span className="text-stone-400">👤</span>}
            />

            <Input
              label={t('password')}
              type="password"
              placeholder={t('passwordPlaceholder')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              prefixElement={<span className="text-stone-400">🔒</span>}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={isLoading}
            >
              {t('login')}
            </Button>
          </form>

          {/* Quick Demo Fill Buttons for Testing */}
          <div className="mt-8 pt-6 border-t border-stone-150">
            {/* <p className="text-xs font-bold text-stone-600 uppercase tracking-wider text-center mb-3">
              {locale === 'ur' ? 'فوری ٹیسٹ اکاؤنٹ منتخب کریں' : 'Quick Test Accounts (Password: bakery123)'}
            </p> */}
            {/* <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin', 'bakery123')}
                className="p-2.5 rounded-xl border border-stone-200 hover:border-orange-500 hover:bg-orange-50/50 font-semibold text-stone-700 text-left rtl:text-right transition-colors"
              >
                👑 <b>Admin</b> (Owner)
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('munshi', 'bakery123')}
                className="p-2.5 rounded-xl border border-stone-200 hover:border-orange-500 hover:bg-orange-50/50 font-semibold text-stone-700 text-left rtl:text-right transition-colors"
              >
                📋 <b>Munshi</b> (Dispatcher)
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('ali', 'bakery123')}
                className="p-2.5 rounded-xl border border-stone-200 hover:border-orange-500 hover:bg-orange-50/50 font-semibold text-stone-700 text-left rtl:text-right transition-colors"
              >
                🚚 <b>Ali</b> (Salesman)
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('shop', 'bakery123')}
                className="p-2.5 rounded-xl border border-stone-200 hover:border-orange-500 hover:bg-orange-50/50 font-semibold text-stone-700 text-left rtl:text-right transition-colors"
              >
                🏪 <b>Shop</b> (Retail Floor)
              </button>
            </div> */}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center text-xs text-stone-500 py-4">
        © {new Date().getFullYear()} MyBakery Enterprise Platform. {locale === 'ur' ? 'تمام حقوق محفوظ ہیں۔' : 'All rights reserved.'}
      </footer>
    </div>
  );
}
