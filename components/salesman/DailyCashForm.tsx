'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';
import { formatPKR } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/date';

export const DailyCashForm: React.FC<{
  userId: string;
  locale?: 'en' | 'ur';
}> = ({ userId, locale = 'en' }) => {
  const t = useTranslations('dailyCash');
  const toast = useToast();

  const [cashAmount, setCashAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const fetchHistory = () => {
    setLoadingHistory(true);
    fetch(`/api/transactions?userId=${userId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.transactions) {
          setHistory(data.transactions.slice(0, 15));
        }
      })
      .finally(() => setLoadingHistory(false));
  };

  useEffect(() => {
    fetchHistory();
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const amt = Number(cashAmount);
    if (isNaN(amt) || amt <= 0) {
      toast.warning(locale === 'ur' ? 'برائے مہربانی درست رقم درج کریں' : 'Please enter a valid cash amount');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'payment_received',
          relatedUserId: userId,
          amount: amt,
          paymentMethod: 'cash',
          notes: notes ? `[Shop Daily Cash] ${notes}` : '[Shop Daily Cash]',
          transactionDate: date,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit cash');
      }

      toast.success(
        locale === 'ur'
          ? `آج کی کیش رقم ${formatPKR(amt, locale)} کامیابی سے جمع ہو گئی`
          : `Daily cash of ${formatPKR(amt, locale)} logged successfully`
      );

      setCashAmount('');
      setNotes('');
      fetchHistory();
    } catch (err: any) {
      toast.error(err.message || 'Error submitting daily cash');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <Card elevation="elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>🏪</span>
            <span>{locale === 'ur' ? 'دکان کی روزانہ نقد فروخت کا اندراج' : 'Shop Daily Cash Collection Log'}</span>
          </CardTitle>
          <p className="text-stone-500 text-base">
            {locale === 'ur'
              ? 'دکان کے کاؤنٹر سے روزانہ اکٹھی ہونے والی نقد رقم درج کریں، یہ خودکار طور پر آپ کے کھاتے میں کریڈٹ ہو جائے گی'
              : 'Log today retail cash intake. It automatically credits your shop ledger balance.'}
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="p-5 rounded-2xl bg-orange-50/70 border border-orange-200">
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                {locale === 'ur' ? 'آج کی کل کیش فروخت (روپے)' : 'Cash Collected Today (PKR)'}
              </label>
              <div className="relative">
                <span className="absolute left-4 rtl:left-auto rtl:right-4 top-3.5 text-stone-400 font-bold text-xl">
                  ₨
                </span>
                <input
                  type="number"
                  step="any"
                  min="1"
                  placeholder="0.00"
                  value={cashAmount}
                  onChange={(e) => setCashAmount(e.target.value)}
                  required
                  className="h-14 w-full pl-12 rtl:pl-4 rtl:pr-12 text-3xl font-black text-stone-900 bg-white border-2 border-orange-300 rounded-xl outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                  {locale === 'ur' ? 'تاریخ' : 'Date'}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-12 w-full px-4 text-base text-stone-900 bg-white border border-stone-200 rounded-xl outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                  {locale === 'ur' ? 'تفصیل یا شفٹ نوٹ (اختیاری)' : 'Shift Note / Remarks (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder={locale === 'ur' ? 'صبح کی شفٹ، کاؤنٹر نمبر...' : 'e.g. Evening shift, counter 1...'}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="h-12 w-full px-4 text-base text-stone-900 bg-white border border-stone-200 rounded-xl outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={submitting}
              leftIcon={<span>✓</span>}
            >
              {t('submit')}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* History of submissions */}
      <Card elevation="default">
        <CardHeader>
          <CardTitle className="text-xl">
            {locale === 'ur' ? 'گزشتہ جمع کروائی گئی کیش رقوم' : 'Recent Daily Cash Submissions'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingHistory ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 bg-stone-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : history.length === 0 ? (
            <p className="text-center py-6 text-stone-500">
              {locale === 'ur' ? 'کوئی سابقہ اندراج موجود نہیں ہے' : 'No recent cash entries.'}
            </p>
          ) : (
            <div className="divide-y divide-stone-150">
              {history.map((tx) => (
                <div key={tx._id} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-stone-900 block">
                      {formatDate(tx.transactionDate, locale)}
                    </span>
                    <span className="text-xs text-stone-500">
                      {tx.notes || 'Daily Cash Log'}
                    </span>
                  </div>
                  <span className="text-lg font-black text-green-600">
                    +{formatPKR(tx.amount, locale)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
