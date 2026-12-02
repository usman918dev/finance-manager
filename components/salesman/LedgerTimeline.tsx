'use client';

import React, { useState } from 'react';
import { formatPKR } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/date';
import { Button } from '@/components/ui/Button';

export interface TimelineEntry {
  id: string;
  date: Date | string;
  type: 'dispatch' | 'payment' | 'return';
  description: string;
  reference?: string;
  debit: number;
  credit: number;
  runningBalance: number;
  method?: string;
  itemsCount?: number;
}

export interface LedgerTimelineProps {
  timeline: TimelineEntry[];
  totalDispatched: number;
  totalPaid: number;
  outstandingBalance: number;
  locale?: 'en' | 'ur';
}

export const LedgerTimeline: React.FC<LedgerTimelineProps> = ({
  timeline,
  totalDispatched,
  totalPaid,
  outstandingBalance,
  locale = 'en',
}) => {
  const [filterType, setFilterType] = useState<'all' | 'dispatch' | 'payment'>('all');

  const filtered = timeline.filter((item) => {
    if (filterType === 'all') return true;
    return item.type === filterType;
  });

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'MyBakery Ledger Summary',
        text: `MyBakery Ledger: Total Dispatched: ₨ ${totalDispatched}, Total Paid: ₨ ${totalPaid}, Outstanding Balance: ₨ ${outstandingBalance}`,
      });
    } else {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      {/* Pinned Summary Banner */}
      <div className="p-5 rounded-3xl bg-stone-900 text-white grid grid-cols-3 gap-2 sm:gap-4 text-center">
        <div>
          <span className="text-xs text-stone-400 font-semibold block uppercase">
            {locale === 'ur' ? 'کل روانگی' : 'Dispatched'}
          </span>
          <span className="text-base sm:text-2xl font-bold text-orange-400 block mt-1">
            {formatPKR(totalDispatched, locale)}
          </span>
        </div>
        <div className="border-x border-stone-800 px-1">
          <span className="text-xs text-stone-400 font-semibold block uppercase">
            {locale === 'ur' ? 'کل ادائیگی' : 'Paid'}
          </span>
          <span className="text-base sm:text-2xl font-bold text-green-400 block mt-1">
            {formatPKR(totalPaid, locale)}
          </span>
        </div>
        <div>
          <span className="text-xs text-stone-400 font-semibold block uppercase">
            {locale === 'ur' ? 'باقی واجب' : 'Outstanding'}
          </span>
          <span className="text-base sm:text-2xl font-extrabold text-white block mt-1">
            {formatPKR(outstandingBalance, locale)}
          </span>
        </div>
      </div>

      {/* Filter and WhatsApp Share Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-1.5 p-1 bg-stone-100 rounded-xl border border-stone-200">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filterType === 'all' ? 'bg-orange-500 text-white' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {locale === 'ur' ? 'تمام' : 'All'}
          </button>
          <button
            onClick={() => setFilterType('dispatch')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filterType === 'dispatch' ? 'bg-orange-500 text-white' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {locale === 'ur' ? 'روانگیاں' : 'Dispatches'}
          </button>
          <button
            onClick={() => setFilterType('payment')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filterType === 'payment' ? 'bg-orange-500 text-white' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {locale === 'ur' ? 'ادائیگیاں' : 'Payments'}
          </button>
        </div>

        <Button variant="outline" size="sm" onClick={handleShare} leftIcon={<span>📤</span>}>
          {locale === 'ur' ? 'شیئر / پرنٹ' : 'Share / Print'}
        </Button>
      </div>

      {/* Timeline List */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl border border-stone-200 text-stone-500">
          {locale === 'ur' ? 'کوئی لین دین موجود نہیں ہے' : 'No ledger activity found.'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isDispatch = item.type === 'dispatch';
            return (
              <div
                key={item.id}
                className={`p-4 rounded-2xl bg-white border flex items-center justify-between gap-3 transition-shadow hover:shadow-sm ${
                  isDispatch ? 'border-orange-200/90' : 'border-green-200/90'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 ${
                      isDispatch ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'
                    }`}
                  >
                    {isDispatch ? '🚚' : '💰'}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-stone-900 text-base">
                      {item.description}
                    </h4>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {formatDate(item.date, locale)}
                      {item.method && ` • ${item.method.toUpperCase()}`}
                      {item.reference && ` • ${item.reference}`}
                    </p>
                  </div>
                </div>

                <div className="text-right rtl:text-left">
                  <span
                    className={`text-lg font-black block ${
                      isDispatch ? 'text-orange-600' : 'text-green-600'
                    }`}
                  >
                    {isDispatch ? `+${formatPKR(item.debit, locale)}` : `-${formatPKR(item.credit, locale)}`}
                  </span>
                  <span className="text-xs font-semibold text-stone-600 block mt-0.5">
                    {locale === 'ur' ? 'بقایا: ' : 'Balance: '}
                    {formatPKR(item.runningBalance, locale)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
