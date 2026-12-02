'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';

export const LanguageToggle: React.FC<{ currentLocale: 'en' | 'ur' }> = ({ currentLocale }) => {
  const pathname = usePathname();
  const router = useRouter();

  const toggleLanguage = () => {
    const nextLocale = currentLocale === 'en' ? 'ur' : 'en';
    // Replace the first locale segment
    const segments = pathname.split('/');
    if (segments[1] === 'en' || segments[1] === 'ur') {
      segments[1] = nextLocale;
    } else {
      segments.unshift(nextLocale);
    }
    const newPath = segments.join('/') || `/${nextLocale}`;
    // Set locale cookie
    document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
    router.push(newPath);
    router.refresh();
  };

  return (
    <button
      onClick={toggleLanguage}
      type="button"
      className="flex items-center gap-1.5 h-11 px-3.5 rounded-xl bg-stone-100 hover:bg-orange-50 border border-stone-200/80 hover:border-orange-200 text-stone-700 hover:text-orange-600 font-bold text-sm transition-all duration-200 cursor-pointer select-none"
      title="Switch Language / زبان تبدیل کریں"
    >
      <span className={currentLocale === 'en' ? 'text-orange-600 font-extrabold' : 'text-stone-400'}>
        EN
      </span>
      <span className="text-stone-300">|</span>
      <span className={currentLocale === 'ur' ? 'text-orange-600 font-extrabold' : 'text-stone-400'}>
        اردو
      </span>
    </button>
  );
};
