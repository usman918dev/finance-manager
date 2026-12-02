import React from 'react';
import { Card } from '@/components/ui/Card';
import { formatPKR } from '@/lib/utils/currency';

export interface BalanceSummaryCardProps {
  outstandingBalance: number;
  totalDispatched: number;
  totalPaid: number;
  status: 'cleared' | 'in_debt' | 'credit';
  locale?: 'en' | 'ur';
}

export const BalanceSummaryCard: React.FC<BalanceSummaryCardProps> = ({
  outstandingBalance,
  totalDispatched,
  totalPaid,
  status,
  locale = 'en',
}) => {
  const isInDebt = status === 'in_debt';
  const isCleared = status === 'cleared';

  return (
    <Card
      elevation="elevated"
      className={`text-white overflow-hidden relative shadow-lg ${
        isInDebt
          ? 'bg-gradient-to-br from-red-600 via-red-500 to-rose-700'
          : isCleared
          ? 'bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700'
          : 'bg-gradient-to-br from-blue-600 via-indigo-600 to-sky-700'
      }`}
    >
      <div className="relative z-10 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase font-extrabold tracking-wider bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-white">
            {locale === 'ur' ? 'کھاتے کی موجودہ حالت' : 'Account Financial Status'}
          </span>
          <span className="text-2xl">{isInDebt ? '⚠️' : isCleared ? '✅' : 'ℹ️'}</span>
        </div>

        <div>
          <span className="text-sm font-semibold opacity-90 block">
            {isInDebt
              ? locale === 'ur' ? 'آپ پر واجب الادا رقم' : 'You Currently Owe'
              : isCleared
              ? locale === 'ur' ? 'کھاتہ مکمل صاف ہے' : 'Account Cleared'
              : locale === 'ur' ? 'آپ کا کریڈٹ بیلنس' : 'Credit Balance'}
          </span>
          <span className="text-4xl sm:text-5xl font-black tracking-tight mt-1 block">
            {formatPKR(Math.abs(outstandingBalance), locale)}
          </span>
        </div>

        <div className="pt-4 border-t border-white/20 grid grid-cols-2 gap-4">
          <div>
            <span className="text-xs opacity-80 block">
              {locale === 'ur' ? 'کل موصولہ مال' : 'Total Goods Received'}
            </span>
            <span className="text-lg font-bold">
              {formatPKR(totalDispatched, locale)}
            </span>
          </div>
          <div>
            <span className="text-xs opacity-80 block">
              {locale === 'ur' ? 'کل جمع کروائی رقم' : 'Total Payments Made'}
            </span>
            <span className="text-lg font-bold">
              {formatPKR(totalPaid, locale)}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};
