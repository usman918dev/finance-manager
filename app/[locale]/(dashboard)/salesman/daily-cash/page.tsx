import React from 'react';
import { getSession } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/shared/PageHeader';
import { DailyCashForm } from '@/components/salesman/DailyCashForm';

export default async function DailyCashPage({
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

  // Only shop salesmen or admins have access
  if (session.role === 'salesman' && session.salesmanType !== 'shop') {
    redirect(`/${loc}/salesman/dashboard`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shop Daily Cash Log"
        titleUrdu="دکان کی روزانہ نقد فروخت"
        description="Submit end-of-day cash collection to automatically credit the shop ledger"
        descriptionUrdu="دن کے اختتام پر نقد کیش کا اندراج کریں جو خودکار طور پر دکان کے کھاتے میں جمع ہو جائے گا"
        locale={loc}
      />

      <DailyCashForm userId={session.id} locale={loc} />
    </div>
  );
}
