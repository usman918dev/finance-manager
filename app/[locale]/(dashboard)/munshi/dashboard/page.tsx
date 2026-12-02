import React from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { connectDB } from '@/lib/db/mongoose';
import { Dispatch } from '@/lib/db/models/Dispatch';
import { Inventory } from '@/lib/db/models/Inventory';
import { formatPKR } from '@/lib/utils/currency';
import { formatTime } from '@/lib/utils/date';

export const dynamic = 'force-dynamic';

export default async function MunshiDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = (locale as 'en' | 'ur') || 'en';

  await connectDB();

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  // Today's dispatches count & value
  const todayDispatches = await Dispatch.find({ dispatchedAt: { $gte: todayStart } })
    .populate('recipientId', 'name nameUrdu')
    .sort({ dispatchedAt: -1 })
    .lean();

  const todayDispatchTotal = todayDispatches.reduce((sum, d) => sum + d.totalValue, 0);

  // Count low stock items (<= 20)
  const lowStockCount = await Inventory.countDocuments({ quantity: { $lte: 20 } });

  const quickActions = [
    {
      href: `/${loc}/munshi/production-entry`,
      titleEn: 'Production Entry',
      titleUr: 'پیداواری مال کا اندراج',
      descEn: 'Log incoming baked items from upper floor',
      descUr: 'اوپر والے فلور سے آنے والا مال گودام میں درج کریں',
      icon: '📥',
      color: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      href: `/${loc}/munshi/dispatch`,
      titleEn: 'Dispatch Goods',
      titleUr: 'مال کی روانگی بنائیں',
      descEn: 'Hand over stock to salesmen & shop account',
      descUr: 'سیلز مین یا دکان کو مال حوالے کریں',
      icon: '🚚',
      color: 'bg-orange-50 text-orange-700 border-orange-200',
    },
    {
      href: `/${loc}/munshi/payments`,
      titleEn: 'Record Payment',
      titleUr: 'ادائیگی وصولی درج کریں',
      descEn: 'Receive cash / bank payment from salesmen',
      descUr: 'سیلز مین کی طرف سے دی گئی رقم درج کریں',
      icon: '💰',
      color: 'bg-green-50 text-green-700 border-green-200',
    },
    {
      href: `/${loc}/munshi/inventory`,
      titleEn: 'Inventory View',
      titleUr: 'اسٹاک جائزہ',
      descEn: 'Check current stock quantities and levels',
      descUr: 'تمام اشیاء کی موجودہ مقدار چیک کریں',
      icon: '📦',
      color: 'bg-stone-100 text-stone-700 border-stone-200',
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Munshi Control Station"
        titleUrdu="منشی ڈیش بورڈ (ڈسپیچ و گودام کنٹرول)"
        description="Daily stock inbound, salesman dispatches, and payment collections"
        descriptionUrdu="روزانہ مال کی آمد، سیلز مین روانگی، اور ادائیگیوں کا انتظام"
        locale={loc}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card elevation="elevated" className="border-l-4 border-l-orange-500">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
            {loc === 'ur' ? 'آج کی کل روانگی' : "Today's Dispatched Value"}
          </span>
          <span className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-2 block">
            {formatPKR(todayDispatchTotal, loc)}
          </span>
          <span className="text-sm font-semibold text-stone-500 mt-1 block">
            {todayDispatches.length} {loc === 'ur' ? 'روانگیاں مکمل' : 'dispatches completed today'}
          </span>
        </Card>

        <Card elevation="elevated" className="border-l-4 border-l-amber-500">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
            {loc === 'ur' ? 'کم اسٹاک کی اشیاء' : 'Low Stock Alerts'}
          </span>
          <span className="text-3xl sm:text-4xl font-extrabold text-amber-600 mt-2 block">
            {lowStockCount}
          </span>
          <span className="text-sm font-semibold text-stone-500 mt-1 block">
            {loc === 'ur' ? 'اشیاء کا اسٹاک 20 سے کم ہے' : 'Items have 20 or fewer units in stock'}
          </span>
        </Card>

        <Card elevation="elevated" className="border-l-4 border-l-green-500">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
            {loc === 'ur' ? 'سسٹم حالت' : 'Floor Operations Status'}
          </span>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-3.5 h-3.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-2xl font-bold text-green-700">
              {loc === 'ur' ? 'فعال' : 'Online & Active'}
            </span>
          </div>
          <span className="text-sm font-semibold text-stone-500 mt-1 block">
            {loc === 'ur' ? 'ریئل ٹائم ہم آہنگی' : 'Real-time database sync'}
          </span>
        </Card>
      </div>

      {/* Quick Action Grid */}
      <div>
        <h2 className="text-xl font-bold text-stone-900 mb-4">
          {loc === 'ur' ? 'فوری کارروائیاں' : 'Quick Actions'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link key={action.href} href={action.href} className="group">
              <Card
                hoverable
                className={`h-full border transition-all ${action.color} group-hover:scale-[1.02]`}
              >
                <div className="text-4xl mb-3">{action.icon}</div>
                <h3 className="font-extrabold text-lg text-stone-900">
                  {loc === 'ur' ? action.titleUr : action.titleEn}
                </h3>
                <p className="text-stone-600 text-sm mt-1">
                  {loc === 'ur' ? action.descUr : action.descEn}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Today's Dispatches Activity */}
      <Card elevation="default">
        <CardHeader>
          <CardTitle className="text-xl">
            {loc === 'ur' ? 'آج کی حالیہ روانگیاں' : "Today's Recent Dispatches"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {todayDispatches.length === 0 ? (
            <div className="text-center py-8 text-stone-500">
              {loc === 'ur' ? 'آج ابھی تک کوئی روانگی نہیں بنائی گئی' : 'No dispatches recorded today yet.'}
            </div>
          ) : (
            <div className="divide-y divide-stone-150">
              {todayDispatches.slice(0, 5).map((d: any) => (
                <div key={d._id.toString()} className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🚚</span>
                    <div>
                      <span className="font-bold text-stone-900 block">
                        #{d.dispatchNumber} — {loc === 'ur' ? d.recipientId?.nameUrdu : d.recipientId?.name}
                      </span>
                      <span className="text-xs text-stone-500">
                        {formatTime(d.dispatchedAt)} • {d.items.length} {loc === 'ur' ? 'اشیاء' : 'items'}
                      </span>
                    </div>
                  </div>
                  <span className="text-lg font-extrabold text-stone-900">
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
