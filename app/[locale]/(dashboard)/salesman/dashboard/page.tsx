import React from 'react';
import Link from 'next/link';
import { getSession } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import { connectDB } from '@/lib/db/mongoose';
import { Dispatch } from '@/lib/db/models/Dispatch';
import { Transaction } from '@/lib/db/models/Transaction';
import { BalanceSummaryCard } from '@/components/salesman/BalanceSummaryCard';
import { formatPKR } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/date';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

export default async function SalesmanDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = (locale as 'en' | 'ur') || 'en';
  const session = await getSession();

  if (!session) {
    redirect(`/${loc}/login`);
  }

  await connectDB();
  const userId = new mongoose.Types.ObjectId(session.id);

  // Dispatches total
  const dispatches = await Dispatch.find({ recipientId: userId }).sort({ dispatchedAt: -1 }).lean();
  const totalDispatched = dispatches.reduce((sum, d) => sum + d.totalValue, 0);

  // Payments total
  const transactions = await Transaction.find({ relatedUserId: userId }).sort({ transactionDate: -1 }).lean();
  const totalPaid = transactions.reduce((sum, t) => sum + t.amount, 0);

  const outstandingBalance = totalDispatched - totalPaid;
  const status = outstandingBalance > 0 ? 'in_debt' : outstandingBalance < 0 ? 'credit' : 'cleared';

  // Today's dispatches
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayDispatches = dispatches.filter((d) => new Date(d.dispatchedAt) >= todayStart);

  // Last payment
  const lastPayment = transactions.length > 0 ? transactions[0] : null;

  // Greeting
  const hour = new Date().getHours();
  const greetingEn = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const greetingUr = hour < 12 ? 'صبح بخیر' : hour < 17 ? 'دوپہر بخیر' : 'شام بخیر';

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      {/* Top Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-orange-600 uppercase tracking-wider block">
            {loc === 'ur' ? greetingUr : greetingEn}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            {session.name}
          </h1>
        </div>

        {/* Contact Munshi WhatsApp button */}
        <a
          href="https://wa.me/923001234567?text=Assalam-o-Alaikum%20Munshi%20Sahib"
          target="_blank"
          rel="noopener noreferrer"
          className="h-11 px-3.5 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
        >
          <span>💬</span>
          <span>{loc === 'ur' ? 'منشی سے رابطہ' : 'Munshi'}</span>
        </a>
      </div>

      {/* Hero Balance Card */}
      <BalanceSummaryCard
        outstandingBalance={outstandingBalance}
        totalDispatched={totalDispatched}
        totalPaid={totalPaid}
        status={status}
        locale={loc}
      />

      {/* Quick Action Navigation Buttons for Salesman */}
      <div className="grid grid-cols-2 gap-3">
        <Link href={`/${loc}/salesman/my-ledger`}>
          <Button variant="outline" size="md" className="w-full text-sm justify-center" leftIcon={<span>📒</span>}>
            {loc === 'ur' ? 'مکمل کھاتہ' : 'My Ledger'}
          </Button>
        </Link>
        <Link href={`/${loc}/salesman/my-dispatches`}>
          <Button variant="outline" size="md" className="w-full text-sm justify-center" leftIcon={<span>📦</span>}>
            {loc === 'ur' ? 'روانگیاں' : 'Dispatches'}
          </Button>
        </Link>
      </div>

      {/* If Shop account, quick link to Daily Cash */}
      {session.salesmanType === 'shop' && (
        <Link href={`/${loc}/salesman/daily-cash`} className="block">
          <div className="p-4 rounded-2xl bg-orange-500 text-white flex items-center justify-between shadow-md hover:bg-orange-600 transition-all">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🏪</span>
              <div>
                <span className="font-extrabold text-base block">
                  {loc === 'ur' ? 'روزانہ کیش فروخت کا اندراج' : 'Log Daily Cash Collection'}
                </span>
                <span className="text-xs text-orange-100">
                  {loc === 'ur' ? 'آج کی نقد فروخت جمع کروائیں' : 'Submit today retail earnings'}
                </span>
              </div>
            </div>
            <span className="text-xl">➔</span>
          </div>
        </Link>
      )}

      {/* Last Payment Card */}
      {lastPayment && (
        <Card elevation="default" className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 text-green-700 flex items-center justify-center text-lg">
                💰
              </div>
              <div>
                <span className="text-xs font-semibold text-stone-500 block">
                  {loc === 'ur' ? 'آخری ادائیگی' : 'Last Payment Received'}
                </span>
                <span className="font-bold text-stone-900 text-sm">
                  {formatDate(lastPayment.transactionDate, loc)} ({lastPayment.paymentMethod})
                </span>
              </div>
            </div>
            <span className="text-lg font-black text-green-600">
              +{formatPKR(lastPayment.amount, loc)}
            </span>
          </div>
        </Card>
      )}

      {/* Today's Dispatches Section */}
      <Card elevation="default">
        <CardHeader className="mb-2">
          <CardTitle className="text-lg flex items-center justify-between">
            <span>{loc === 'ur' ? 'آج موصولہ مال' : "Today's Received Goods"}</span>
            <span className="text-xs font-semibold text-stone-500">
              {todayDispatches.length} {loc === 'ur' ? 'روانگیاں' : 'entries'}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {todayDispatches.length === 0 ? (
            <p className="text-center py-5 text-sm text-stone-500">
              {loc === 'ur' ? 'آج کوئی نیا مال موصول نہیں ہوا' : 'No dispatches received today.'}
            </p>
          ) : (
            <div className="divide-y divide-stone-150">
              {todayDispatches.map((d: any) => (
                <div key={d._id.toString()} className="py-2.5 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-stone-900 text-sm block">
                      #{d.dispatchNumber}
                    </span>
                    <span className="text-xs text-stone-500">
                      {d.items.length} {loc === 'ur' ? 'اشیاء' : 'items'}
                    </span>
                  </div>
                  <span className="text-base font-extrabold text-stone-900">
                    {formatPKR(d.totalValue, loc)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
