import React from 'react';
import { formatPKR } from '@/lib/utils/currency';

export interface LeaderboardSalesman {
  name: string;
  nameUrdu: string;
  salesmanType: 'field' | 'shop';
  totalValue: number;
  dispatchCount: number;
}

export const SalesmanLeaderboard: React.FC<{
  salesmen: LeaderboardSalesman[];
  locale?: 'en' | 'ur';
}> = ({ salesmen, locale = 'en' }) => {
  if (!salesmen || salesmen.length === 0) {
    return (
      <p className="text-center py-8 text-stone-500 text-sm">
        {locale === 'ur' ? 'اس مہینے کوئی ڈیٹا موجود نہیں' : 'No dispatch data this month.'}
      </p>
    );
  }

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="space-y-3">
      {salesmen.map((s, idx) => (
        <div
          key={idx}
          className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-center justify-between gap-3 hover:bg-orange-50/40 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl w-8 text-center shrink-0">
              {medals[idx] || `${idx + 1}.`}
            </span>
            <div>
              <span className="font-extrabold text-stone-900 text-base block">
                {locale === 'ur' ? s.nameUrdu : s.name}
              </span>
              <span className="text-xs text-stone-500">
                {s.salesmanType === 'shop' ? '🏪 Shop Floor' : '🚚 Route Salesman'} • {s.dispatchCount}{' '}
                {locale === 'ur' ? 'روانگیاں' : 'dispatches'}
              </span>
            </div>
          </div>

          <span className="text-lg font-black text-orange-600">
            {formatPKR(s.totalValue, locale)}
          </span>
        </div>
      ))}
    </div>
  );
};
