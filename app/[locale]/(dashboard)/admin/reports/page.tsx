'use client';

import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatPKR } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/date';
import { useParams } from 'next/navigation';

export default function MonthEndReportPage() {
  const params = useParams();
  const locale = (params?.locale as 'en' | 'ur') || 'en';

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(String(now.getMonth() + 1));
  const [selectedYear, setSelectedYear] = useState(String(now.getFullYear()));
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/month-report?month=${selectedMonth}&year=${selectedYear}`);
      if (res.ok) {
        const data = await res.json();
        setReportData(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const months = [
    { value: '1', label: 'January / جنوری' },
    { value: '2', label: 'February / فروری' },
    { value: '3', label: 'March / مارچ' },
    { value: '4', label: 'April / اپریل' },
    { value: '5', label: 'May / مئی' },
    { value: '6', label: 'June / جون' },
    { value: '7', label: 'July / جولائی' },
    { value: '8', label: 'August / اگست' },
    { value: '9', label: 'September / ستمبر' },
    { value: '10', label: 'October / اکتوبر' },
    { value: '11', label: 'November / نومبر' },
    { value: '12', label: 'December / دسمبر' },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <PageHeader
        title="Month-End Financial Audit Report"
        titleUrdu="ماہانہ اختتامی مالیاتی آڈٹ رپورٹ"
        description="Comprehensive accounting statement of dispatches, cash recovery, shop sales, and closing balances"
        descriptionUrdu="ماہانہ روانگی مال، کیش وصولی، دکان کی فروخت اور اختتامی کھاتہ جات کا مکمل گوشوارہ"
        locale={locale}
        action={
          <div className="flex gap-2 no-print">
            <Button variant="outline" size="md" onClick={() => window.print()} leftIcon={<span>🖨️</span>}>
              {locale === 'ur' ? 'رپورٹ پرنٹ کریں' : 'Print Official Report'}
            </Button>
          </div>
        }
      />

      {/* Filter Controls (Hidden in Print) */}
      <Card elevation="default" className="no-print p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1">
              {locale === 'ur' ? 'مہینہ' : 'Month'}
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="h-11 px-3 text-sm font-semibold bg-white border border-stone-200 rounded-xl"
            >
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1">
              {locale === 'ur' ? 'سال' : 'Year'}
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="h-11 px-3 text-sm font-semibold bg-white border border-stone-200 rounded-xl"
            >
              <option value="2025">2025</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </div>

          <div className="self-end">
            <Button variant="primary" size="md" onClick={fetchReport} isLoading={loading}>
              {locale === 'ur' ? 'رپورٹ حاصل کریں' : 'Generate Report'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Official Printable Report View */}
      {reportData && (
        <div className="space-y-8 bg-white p-6 sm:p-10 rounded-3xl border border-stone-200 shadow-sm print:border-none print:shadow-none print:p-0">
          {/* Official Letterhead */}
          <div className="border-b-2 border-stone-900 pb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-4xl">🥐</span>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
                  MyBakery Enterprise
                </h2>
                <p className="text-xs text-stone-500 font-semibold uppercase tracking-wider">
                  Official Operations & Financial Statement
                </p>
              </div>
            </div>
            <div className="text-right rtl:text-left">
              <span className="text-base font-extrabold text-stone-900 block">
                Period: {selectedMonth}/{selectedYear}
              </span>
              <span className="text-xs text-stone-500">
                Generated: {new Date().toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* KPI Snapshot */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-stone-50 border border-stone-200 text-center">
            <div>
              <span className="text-xs text-stone-500 font-bold uppercase block">Total Dispatched</span>
              <span className="text-xl sm:text-2xl font-black text-orange-600">
                {formatPKR(reportData.totals.totalDispatchedMonth, locale)}
              </span>
            </div>
            <div>
              <span className="text-xs text-stone-500 font-bold uppercase block">Total Collected</span>
              <span className="text-xl sm:text-2xl font-black text-green-600">
                {formatPKR(reportData.totals.totalCollectedMonth, locale)}
              </span>
            </div>
            <div>
              <span className="text-xs text-stone-500 font-bold uppercase block">Total Outstanding</span>
              <span className="text-xl sm:text-2xl font-black text-red-600">
                {formatPKR(reportData.totals.totalOutstandingAll, locale)}
              </span>
            </div>
            <div>
              <span className="text-xs text-stone-500 font-bold uppercase block">Net Cash Realization</span>
              <span className="text-xl sm:text-2xl font-black text-stone-900">
                {formatPKR(reportData.totals.netCashEstimate, locale)}
              </span>
            </div>
          </div>

          {/* Section 1: Dispatch Summary */}
          <div>
            <h3 className="text-lg font-bold text-stone-900 mb-3 pb-2 border-b border-stone-200">
              1. {locale === 'ur' ? 'سیلز مین روانگی کا گوشوارہ' : 'Salesman Dispatch Breakdown'}
            </h3>
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-stone-500 font-bold border-b">
                <tr>
                  <th className="py-2 text-left rtl:text-right">Salesman</th>
                  <th className="py-2 text-center">Dispatches</th>
                  <th className="py-2 text-right rtl:text-left">Total Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-150">
                {reportData.dispatchSummary.map((d: any) => (
                  <tr key={d._id} className="py-2">
                    <td className="py-2 font-medium">
                      {locale === 'ur' ? d.salesmanNameUrdu : d.salesmanName} ({d.salesmanType})
                    </td>
                    <td className="py-2 text-center font-semibold">{d.count}</td>
                    <td className="py-2 text-right rtl:text-left font-bold text-orange-600">
                      {formatPKR(d.totalDispatched, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Section 2: Collection Summary */}
          <div>
            <h3 className="text-lg font-bold text-stone-900 mb-3 pb-2 border-b border-stone-200">
              2. {locale === 'ur' ? 'کیش وصولی بمطابق طریقہ ادائیگی' : 'Collection by Payment Method'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {reportData.collectionSummary.map((c: any) => (
                <div key={c._id} className="p-4 rounded-xl bg-stone-50 border border-stone-200">
                  <span className="text-xs text-stone-500 uppercase font-bold block">
                    {c._id?.replace('_', ' ').toUpperCase()}
                  </span>
                  <span className="text-xl font-black text-green-700 block mt-1">
                    {formatPKR(c.totalAmount, locale)}
                  </span>
                  <span className="text-xs text-stone-400">{c.count} transactions</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Outstanding Balances */}
          <div>
            <h3 className="text-lg font-bold text-stone-900 mb-3 pb-2 border-b border-stone-200">
              3. {locale === 'ur' ? 'اختتامی واجب الادا بقایا جات' : 'Month-End Outstanding Balances'}
            </h3>
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-stone-500 font-bold border-b">
                <tr>
                  <th className="py-2 text-left rtl:text-right">Salesman</th>
                  <th className="py-2 text-right rtl:text-left">Total Goods</th>
                  <th className="py-2 text-right rtl:text-left">Total Paid</th>
                  <th className="py-2 text-right rtl:text-left">Outstanding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-150">
                {reportData.outstandingBalances.map((b: any) => (
                  <tr key={b._id} className="py-2">
                    <td className="py-2 font-medium">
                      {locale === 'ur' ? b.nameUrdu : b.name}
                    </td>
                    <td className="py-2 text-right rtl:text-left">{formatPKR(b.totalDispatched, locale)}</td>
                    <td className="py-2 text-right rtl:text-left text-green-600">{formatPKR(b.totalPaid, locale)}</td>
                    <td className="py-2 text-right rtl:text-left font-black text-red-600">
                      {formatPKR(b.outstanding, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Section 4: Shop Cash Log */}
          <div>
            <h3 className="text-lg font-bold text-stone-900 mb-3 pb-2 border-b border-stone-200">
              4. {locale === 'ur' ? 'دکان کی روزانہ نقد فروخت کا ریکارڈ' : 'Shop Counter Daily Cash Entries'}
            </h3>
            {reportData.shopCashLogs.length === 0 ? (
              <p className="text-sm text-stone-400">No shop cash entries recorded in this period.</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {reportData.shopCashLogs.map((log: any) => (
                  <div key={log._id} className="p-2.5 rounded-lg bg-stone-50 flex justify-between text-xs">
                    <span>
                      <b>{formatDate(log.transactionDate, locale)}</b> — {log.notes}
                    </span>
                    <span className="font-bold text-green-700">{formatPKR(log.amount, locale)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
