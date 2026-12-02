import React from 'react';
import { getSession } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/shared/PageHeader';
import { DispatchHistoryList } from '@/components/salesman/DispatchHistoryList';
import { connectDB } from '@/lib/db/mongoose';
import { Dispatch } from '@/lib/db/models/Dispatch';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

export default async function SalesmanDispatchesPage({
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

  const rawDispatches = await Dispatch.find({ recipientId: userId })
    .sort({ dispatchedAt: -1 })
    .lean();

  const dispatches = rawDispatches.map((d: any) => ({
    _id: d._id.toString(),
    dispatchNumber: d.dispatchNumber,
    items: d.items.map((it: any) => ({
      productId: it.productId.toString(),
      productName: it.productName,
      quantity: it.quantity,
      unit: it.unit,
      wholesalePrice: it.wholesalePrice,
      lineTotal: it.lineTotal,
    })),
    totalValue: d.totalValue,
    status: d.status,
    dispatchedAt: d.dispatchedAt,
    notes: d.notes,
  }));

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <PageHeader
        title="My Dispatches History"
        titleUrdu="موصول شدہ مال کا ریکارڈ"
        description="All dispatches delivered to you from the bakery dispatch counter"
        descriptionUrdu="بیکری سے آپ کو موصول ہونے والے تمام مال کا ریکارڈ"
        locale={loc}
      />

      <DispatchHistoryList dispatches={dispatches} locale={loc} />
    </div>
  );
}
