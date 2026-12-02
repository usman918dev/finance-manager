import React from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/shared/PageHeader';
import { KPICard } from '@/components/admin/KPICard';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { connectDB } from '@/lib/db/mongoose';
import { Dispatch } from '@/lib/db/models/Dispatch';
import { Transaction } from '@/lib/db/models/Transaction';
import { User } from '@/lib/db/models/User';
import { formatPKR } from '@/lib/utils/currency';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = (locale as 'en' | 'ur') || 'en';

  await connectDB();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  // 1. Total Dispatched (This Month)
  const monthDispatches = await Dispatch.aggregate([
    { $match: { dispatchedAt: { $gte: startOfMonth, $lte: endOfMonth } } },
    { $group: { _id: null, total: { $sum: '$totalValue' }, count: { $sum: 1 } } },
  ]);
  const totalDispatchedMonth = monthDispatches[0]?.total || 0;

  // 2. Total Collected (This Month)
  const monthPayments = await Transaction.aggregate([
    {
      $match: {
        transactionDate: { $gte: startOfMonth, $lte: endOfMonth },
        type: 'payment_received',
      },
    },
    { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
  ]);
  const totalCollectedMonth = monthPayments[0]?.total || 0;

  // 3. Outstanding Debt (All Time)
  const allDispatches = await Dispatch.aggregate([
    { $group: { _id: null, total: { $sum: '$totalValue' } } },
  ]);
  const allPayments = await Transaction.aggregate([
    { $match: { type: 'payment_received' } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  const grandDispatched = allDispatches[0]?.total || 0;
  const grandPaid = allPayments[0]?.total || 0;
  const outstandingDebtAllTime = Math.max(0, grandDispatched - grandPaid);

  // 4. Shop Revenue (This Month)
  const shopUsers = await User.find({ salesmanType: 'shop' }).select('_id');
  const shopUserIds = shopUsers.map((u) => u._id);
  const shopPayments = await Transaction.aggregate([
    {
      $match: {
        relatedUserId: { $in: shopUserIds },
        transactionDate: { $gte: startOfMonth, $lte: endOfMonth },
        type: 'payment_received',
      },
    },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  const shopRevenueMonth = shopPayments[0]?.total || 0;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Owner Executive Dashboard"
        titleUrdu="مالک کا مرکزی ڈیش بورڈ"
        description="Enterprise bakery operations, financial collections, and outstanding ledgers"
        descriptionUrdu="بیکری کے مجموعی مالی امور، ریکوری، اور تمام کھاتوں کا جائزہ"
        locale={loc}
      />

      {/* 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard
          title="Dispatched Value (Month)"
          titleUrdu="ماہانہ کل روانگی مال"
          value={totalDispatchedMonth}
          subtitle={`${monthDispatches[0]?.count || 0} dispatches completed`}
          subtitleUrdu="کل روانگیاں رواں ماہ"
          icon="🚚"
          accentColor="orange"
          locale={loc}
        />

        <KPICard
          title="Collected Cash (Month)"
          titleUrdu="ماہانہ وصول شدہ رقم"
          value={totalCollectedMonth}
          subtitle={`${monthPayments[0]?.count || 0} payments recorded`}
          subtitleUrdu="کل وصولیاں رواں ماہ"
          icon="💰"
          accentColor="green"
          locale={loc}
        />

        <KPICard
          title="Outstanding Debt (All Time)"
          titleUrdu="کل واجب الادا رقم (مارکیٹ قرض)"
          value={outstandingDebtAllTime}
          subtitle="Net unpaid goods across salesmen"
          subtitleUrdu="مارکیٹ و سیلز مینز میں پھنسی رقم"
          icon="⚠️"
          accentColor="red"
          locale={loc}
        />

        <KPICard
          title="Shop Revenue (Month)"
          titleUrdu="دکان کی کاؤنٹر فروخت (ماہانہ)"
          value={shopRevenueMonth}
          subtitle="Ground floor retail cash intake"
          subtitleUrdu="مین فلور ریٹیل کیش آمدن"
          icon="🏪"
          accentColor="blue"
          locale={loc}
        />
      </div>

      {/* Administrative Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Link href={`/${loc}/admin/analytics`}>
          <Card hoverable className="p-6 bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-md">
            <span className="text-3xl mb-2 block">📈</span>
            <h3 className="font-extrabold text-xl">
              {loc === 'ur' ? 'کاروباری تجزیات و گراف' : 'Business Analytics & Trends'}
            </h3>
            <p className="text-orange-100 text-sm mt-1">
              {loc === 'ur' ? 'آمدنی کا 30 روزہ گراف، سرفہرست اشیاء اور سیلز مینز' : '30-day revenue vs collections, top products, sales rankings.'}
            </p>
          </Card>
        </Link>

        <Link href={`/${loc}/admin/ledgers`}>
          <Card hoverable className="p-6 bg-stone-900 text-white shadow-md">
            <span className="text-3xl mb-2 block">📒</span>
            <h3 className="font-extrabold text-xl">
              {loc === 'ur' ? 'تمام سیلز مینز کے کھاتے' : 'All Salesman Ledgers'}
            </h3>
            <p className="text-stone-300 text-sm mt-1">
              {loc === 'ur' ? 'ہر سیلز مین کا علیحدہ کھاتہ، بیلنس اور تفصیلات' : 'Inspect individual balances, transaction timelines, and CSV export.'}
            </p>
          </Card>
        </Link>

        <Link href={`/${loc}/admin/reports`}>
          <Card hoverable className="p-6 bg-white border border-stone-200 text-stone-900 shadow-md">
            <span className="text-3xl mb-2 block">📑</span>
            <h3 className="font-extrabold text-xl">
              {loc === 'ur' ? 'ماہانہ آڈٹ رپورٹ' : 'Month-End Audit Report'}
            </h3>
            <p className="text-stone-500 text-sm mt-1">
              {loc === 'ur' ? 'مکمل ماہانہ حساب کتاب، نیٹ کیش کا تخمینہ اور پرنٹ' : 'Generate complete month-end statement and print official PDF.'}
            </p>
          </Card>
        </Link>
      </div>
    </div>
  );
}
