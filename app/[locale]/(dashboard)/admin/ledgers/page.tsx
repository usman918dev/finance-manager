import React from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { OutstandingLedgerTable } from '@/components/admin/OutstandingLedgerTable';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

export default async function AdminLedgersPage({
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

  let ledgers: any[] = [];
  try {
    const res = await fetch(`${protocol}://${host}/api/ledgers`, {
      headers: { cookie },
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      ledgers = data.ledgers || [];
    }
  } catch (err) {
    console.error('Failed to fetch all ledgers:', err);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Outstanding Ledgers & Financial Balances"
        titleUrdu="تمام کھاتے اور واجب الادا رقوم"
        description="Monitor debt and credit status across all route salesmen and ground shop account"
        descriptionUrdu="تمام سیلز مینز اور دکان کے کھاتوں کی تفصیلی فہرست، بیلنس اور بقایا جات"
        locale={loc}
      />

      <OutstandingLedgerTable ledgers={ledgers} locale={loc} />
    </div>
  );
}
