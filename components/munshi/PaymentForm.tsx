'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';
import { formatPKR } from '@/lib/utils/currency';

interface Salesman {
  _id: string;
  name: string;
  nameUrdu: string;
  username: string;
  salesmanType: 'field' | 'shop';
}

export const PaymentForm: React.FC<{ locale: 'en' | 'ur' }> = ({ locale }) => {
  const t = useTranslations('payments');
  const toast = useToast();

  const [salesmen, setSalesmen] = useState<Salesman[]>([]);
  const [selectedSalesmanId, setSelectedSalesmanId] = useState('');
  const [currentBalance, setCurrentBalance] = useState<number>(0);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank_transfer' | 'easypaisa'>('cash');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/users?role=salesman')
      .then((res) => res.json())
      .then((data) => {
        if (data.users) setSalesmen(data.users);
      });
  }, []);

  useEffect(() => {
    if (!selectedSalesmanId) {
      setCurrentBalance(0);
      return;
    }

    fetch(`/api/ledgers/${selectedSalesmanId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.summary) {
          setCurrentBalance(data.summary.outstandingBalance);
        }
      });
  }, [selectedSalesmanId]);

  const enteredAmount = Number(amount) || 0;
  const balanceAfter = currentBalance - enteredAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedSalesmanId) {
      toast.warning(locale === 'ur' ? 'برائے مہربانی سیلز مین منتخب کریں' : 'Please select a salesman');
      return;
    }

    if (enteredAmount <= 0) {
      toast.warning(locale === 'ur' ? 'درست رقم درج کریں' : 'Please enter a valid amount');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'payment_received',
          relatedUserId: selectedSalesmanId,
          amount: enteredAmount,
          paymentMethod,
          notes,
          transactionDate: date,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to record payment');
      }

      toast.success(
        locale === 'ur'
          ? `رقم ${formatPKR(enteredAmount, locale)} کامیابی سے درج ہو گئی`
          : `Payment of ${formatPKR(enteredAmount, locale)} recorded successfully`
      );

      // Refresh balance
      setCurrentBalance(balanceAfter);
      setAmount('');
      setNotes('');
    } catch (err: any) {
      toast.error(err.message || 'Error recording payment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card elevation="elevated" className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span>💰</span>
          <span>{locale === 'ur' ? 'سیلز مین سے وصول شدہ ادائیگی کا اندراج' : 'Record Received Payment'}</span>
        </CardTitle>
        <p className="text-stone-500 text-base">
          {locale === 'ur'
            ? 'سیلز مین یا دکان کی طرف سے جمع کروائی گئی کیش رقم کو ان کے کھاتے میں کریڈٹ کریں'
            : 'Log cash or digital payment handed in by route salesmen or shop accounts.'}
        </p>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Salesman Dropdown */}
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
              {locale === 'ur' ? 'سیلز مین منتخب کریں' : 'Select Salesman'}
            </label>
            <select
              value={selectedSalesmanId}
              onChange={(e) => setSelectedSalesmanId(e.target.value)}
              required
              className="h-13 w-full px-4 text-base font-bold text-stone-900 bg-white border-2 border-stone-200 rounded-xl outline-none focus:border-orange-500 cursor-pointer"
            >
              <option value="">{locale === 'ur' ? '-- سیلز مین منتخب کریں --' : '-- Choose Salesman --'}</option>
              {salesmen.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.salesmanType === 'shop' ? '🏪 [SHOP] ' : '🚚 [FIELD] '}
                  {locale === 'ur' ? s.nameUrdu : s.name} (@{s.username})
                </option>
              ))}
            </select>
          </div>

          {/* Amount & Method Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                {locale === 'ur' ? 'وصول شدہ رقم (روپے)' : 'Amount Received (PKR)'}
              </label>
              <div className="relative">
                <span className="absolute left-4 rtl:left-auto rtl:right-4 top-3 text-stone-400 font-bold text-lg">
                  ₨
                </span>
                <input
                  type="number"
                  step="any"
                  min="1"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="h-13 w-full pl-12 rtl:pl-4 rtl:pr-12 text-2xl font-black text-stone-900 bg-white border-2 border-stone-200 rounded-xl outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                {locale === 'ur' ? 'ادائیگی کا ذریعہ' : 'Payment Method'}
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="h-13 w-full px-4 text-base font-bold text-stone-900 bg-white border-2 border-stone-200 rounded-xl outline-none focus:border-orange-500 cursor-pointer"
              >
                <option value="cash">💵 {locale === 'ur' ? 'نقد (کیش)' : 'Cash'}</option>
                <option value="bank_transfer">🏦 {locale === 'ur' ? 'بینک ٹرانسفر' : 'Bank Transfer'}</option>
                <option value="easypaisa">📱 {locale === 'ur' ? 'ایزی پیسہ / جاز کیش' : 'EasyPaisa / JazzCash'}</option>
              </select>
            </div>
          </div>

          {/* Date & Notes */}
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
                {locale === 'ur' ? 'تفصیل یا رسید نمبر' : 'Notes / Reference'}
              </label>
              <input
                type="text"
                placeholder={locale === 'ur' ? 'اختیاری تفصیل...' : 'Receipt #, notes...'}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="h-12 w-full px-4 text-base text-stone-900 bg-white border border-stone-200 rounded-xl outline-none focus:border-orange-500"
              />
            </div>
          </div>

          {/* Live Balance Preview Card */}
          {selectedSalesmanId && (
            <div className="p-5 rounded-2xl bg-stone-100 border border-stone-200/80 grid grid-cols-2 sm:grid-cols-3 gap-4 items-center">
              <div>
                <span className="text-xs text-stone-500 font-semibold block">
                  {locale === 'ur' ? 'پہلے کا بیلنس' : 'Balance Before'}
                </span>
                <span className="text-xl font-bold text-red-600">
                  {formatPKR(currentBalance, locale)}
                </span>
              </div>

              <div>
                <span className="text-xs text-stone-500 font-semibold block">
                  {locale === 'ur' ? 'ادائیگی رقم' : 'Payment Amount'}
                </span>
                <span className="text-xl font-bold text-green-600">
                  - {formatPKR(enteredAmount, locale)}
                </span>
              </div>

              <div className="col-span-2 sm:col-span-1 border-t sm:border-t-0 sm:border-l rtl:sm:border-l-0 rtl:sm:border-r border-stone-300 pt-2 sm:pt-0 sm:pl-4 rtl:sm:pl-0 rtl:sm:pr-4">
                <span className="text-xs text-stone-500 font-semibold block">
                  {locale === 'ur' ? 'ادائیگی کے بعد باقی' : 'Balance After'}
                </span>
                <span
                  className={`text-2xl font-black ${
                    balanceAfter > 0 ? 'text-red-700' : 'text-green-700'
                  }`}
                >
                  {formatPKR(balanceAfter, locale)}
                </span>
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            isLoading={submitting}
            leftIcon={<span>💰</span>}
          >
            {t('recordPayment')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
