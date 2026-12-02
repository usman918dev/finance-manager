import React from 'react';
import { getSession } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/shared/PageHeader';
import { LedgerTimeline } from '@/components/salesman/LedgerTimeline';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

export default async function SalesmanLedgerPage({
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

  // Fetch ledger data from internal API
  const reqHeaders = await headers();
  const host = reqHeaders.get('host') || 'localhost:3000';
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';

  let ledgerData = {
    summary: { totalDispatched: 0, totalPaid: 0, outstandingBalance: 0 },
    timeline: [],
  };

  try {
    const res = await fetch(`${protocol}://${host}/api/ledgers/${session.id}`, {
      headers: {
        cookie: reqHeaders.get('cookie') || '',
      },
      cache: 'no-store',
    });
    if (res.ok) {
      ledgerData = await res.json();
    }
  } catch (err) {
    console.error('Error fetching salesman ledger:', err);
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <PageHeader
        title="My Personal Ledger"
        titleUrdu="میرا ذاتی کھاتہ"
        description="Complete chronological statement of goods received and payments submitted"
        descriptionUrdu="موصول شدہ مال اور جمع کروائی گئی رقوم کی مکمل تفصیلات"
        locale={loc}
      />

      <LedgerTimeline
        timeline={ledgerData.timeline}
        totalDispatched={ledgerData.summary.totalDispatched}
        totalPaid={ledgerData.summary.totalPaid}
        outstandingBalance={ledgerData.summary.outstandingBalance}
        locale={loc}
      />
    </div>
  );
}
