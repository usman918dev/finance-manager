import React from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { RevenueLineChart } from '@/components/admin/RevenueLineChart';
import { TopProductsChart } from '@/components/admin/TopProductsChart';
import { SalesmanLeaderboard } from '@/components/admin/SalesmanLeaderboard';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

export default async function AdminAnalyticsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = (locale as 'en' | 'ur') || 'en';

  const reqHeaders = await headers();
  const host = reqHeaders.get('host') || 'localhost:3000';
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  const cookie = reqHeaders.get('cookie') || '';

  let revenueChartData: any[] = [];
  let topProducts: any[] = [];
  let topSalesmen: any[] = [];

  try {
    const [revRes, prodRes, salesRes] = await Promise.all([
      fetch(`${protocol}://${host}/api/analytics/revenue`, { headers: { cookie }, cache: 'no-store' }),
      fetch(`${protocol}://${host}/api/analytics/top-products`, { headers: { cookie }, cache: 'no-store' }),
      fetch(`${protocol}://${host}/api/analytics/top-salesmen`, { headers: { cookie }, cache: 'no-store' }),
    ]);

    if (revRes.ok) revenueChartData = (await revRes.json()).chartData || [];
    if (prodRes.ok) topProducts = (await prodRes.json()).topProducts || [];
    if (salesRes.ok) topSalesmen = (await salesRes.json()).topSalesmen || [];
  } catch (err) {
    console.error('Analytics page fetch error:', err);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Operations & Financial Analytics"
        titleUrdu="کاروباری تجزیات و گراف"
        description="30-day dispatch volume versus cash collections, top selling products, and salesman performance"
        descriptionUrdu="روانگی بمقابلہ وصولی، سب سے زیادہ بکنے والی مصنوعات اور بہترین سیلز مین"
        locale={loc}
      />

      {/* 30-Day Revenue vs Collection Line Chart */}
      <Card elevation="elevated">
        <CardHeader>
          <CardTitle className="text-xl">
            {loc === 'ur' ? '30 روزہ روانگی مال بمقابلہ کیش وصولی' : '30-Day Dispatched Revenue vs. Collected Cash'}
          </CardTitle>
          <p className="text-sm text-stone-500">
            {loc === 'ur'
              ? 'نارنجی لکیر روانگی کی قیمت کو ظاہر کرتی ہے جبکہ سبز لکیر جمع شدہ کیش کو ظاہر کرتی ہے'
              : 'Orange line represents total value of goods dispatched; green represents cash payments received.'}
          </p>
        </CardHeader>
        <CardContent>
          <RevenueLineChart data={revenueChartData} locale={loc} />
        </CardContent>
      </Card>

      {/* Top Products & Top Salesmen Dual Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 Products Chart */}
        <Card elevation="elevated">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <span>🥐</span>
              <span>{loc === 'ur' ? 'سب سے زیادہ بکنے والی 5 مصنوعات' : 'Top 5 Products (By Value)'}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <p className="text-center py-10 text-stone-400">No product sales data yet.</p>
            ) : (
              <TopProductsChart data={topProducts} locale={loc} />
            )}
          </CardContent>
        </Card>

        {/* Top Salesmen Leaderboard */}
        <Card elevation="elevated">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <span>🏆</span>
              <span>{loc === 'ur' ? 'نمایاں سیلز مین (رواں ماہ)' : 'Top Salesmen (This Month)'}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SalesmanLeaderboard salesmen={topSalesmen} locale={loc} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
