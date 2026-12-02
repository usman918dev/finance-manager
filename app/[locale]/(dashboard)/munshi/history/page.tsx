import React from 'react';
import { redirect } from 'next/navigation';
import mongoose from 'mongoose';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card } from '@/components/ui/Card';
import { DispatchHistoryList, DispatchRecord } from '@/components/salesman/DispatchHistoryList';
import { getSession } from '@/lib/auth/jwt';
import { connectDB } from '@/lib/db/mongoose';
import { Dispatch } from '@/lib/db/models/Dispatch';
import { Transaction } from '@/lib/db/models/Transaction';
import { User } from '@/lib/db/models/User';
import { formatPKR } from '@/lib/utils/currency';
import { formatDateTime } from '@/lib/utils/date';

interface PaymentRecord {
  id: string;
  type: 'payment_received' | 'return_credit';
  amount: number;
  paymentMethod: 'cash' | 'bank_transfer' | 'easypaisa';
  transactionDate: string;
  notes: string;
  salesmanName: string;
}

export const dynamic = 'force-dynamic';

export default async function MunshiHistoryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = (locale as 'en' | 'ur') || 'en';
  const session = await getSession();

  if (!session) redirect(`/${loc}/login`);
  if (session.role !== 'munshi') redirect(`/${loc}/${session.role}/dashboard`);

  await connectDB();
  const userId = new mongoose.Types.ObjectId(session.id);

  const [rawDispatches, rawTransactions] = await Promise.all([
    Dispatch.find({ dispatchedBy: userId }).sort({ dispatchedAt: -1 }).lean(),
    Transaction.find({ receivedBy: userId }).sort({ transactionDate: -1 }).lean(),
  ]);

  const relatedUserIds = [...new Set(rawTransactions.map((transaction) => transaction.relatedUserId.toString()))];
  const relatedUsers = relatedUserIds.length > 0
    ? await User.find({ _id: { $in: relatedUserIds } }).select('name nameUrdu').lean()
    : [];
  const relatedUsersById = new Map(relatedUsers.map((user) => [user._id.toString(), user]));

  const dispatches: DispatchRecord[] = rawDispatches.map((dispatch) => ({
    _id: dispatch._id.toString(),
    dispatchNumber: dispatch.dispatchNumber,
    items: dispatch.items.map((item) => ({
      productId: item.productId.toString(),
      productName: item.productName,
      quantity: item.quantity,
      unit: item.unit,
      wholesalePrice: item.wholesalePrice,
      lineTotal: item.lineTotal,
    })),
    totalValue: dispatch.totalValue,
    status: dispatch.status,
    dispatchedAt: dispatch.dispatchedAt.toISOString(),
    notes: dispatch.notes,
  }));

  const payments: PaymentRecord[] = rawTransactions.map((transaction) => {
    const salesman = relatedUsersById.get(transaction.relatedUserId.toString());
    return {
      id: transaction._id.toString(),
      type: transaction.type,
      amount: transaction.amount,
      paymentMethod: transaction.paymentMethod,
      transactionDate: transaction.transactionDate.toISOString(),
      notes: transaction.notes || '',
      salesmanName: salesman
        ? loc === 'ur' ? salesman.nameUrdu : salesman.name
        : loc === 'ur' ? 'نامعلوم سیلز مین' : 'Unknown salesman',
    };
  });

  const totalDispatched = dispatches.reduce((sum, dispatch) => sum + dispatch.totalValue, 0);
  const totalPayments = payments.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Activity History"
        titleUrdu="میری سرگرمیوں کا ریکارڈ"
        description="Review the dispatches you created and payments you recorded"
        descriptionUrdu="اپنی بنائی ہوئی روانگیوں اور درج کردہ ادائیگیوں کا ریکارڈ دیکھیں"
        locale={loc}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="border-l-4 border-l-orange-500">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
            {loc === 'ur' ? 'میری کل روانگیاں' : 'Total Dispatches I Created'}
          </span>
          <span className="text-2xl font-extrabold text-stone-900 mt-2 block">
            {dispatches.length} <span className="text-base font-semibold text-stone-500">• {formatPKR(totalDispatched, loc)}</span>
          </span>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
            {loc === 'ur' ? 'میری درج کردہ ادائیگیاں' : 'Payments I Recorded'}
          </span>
          <span className="text-2xl font-extrabold text-stone-900 mt-2 block">
            {payments.length} <span className="text-base font-semibold text-stone-500">• {formatPKR(totalPayments, loc)}</span>
          </span>
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-stone-900">
          {loc === 'ur' ? 'میری بنائی ہوئی روانگیاں' : 'Dispatches I Created'}
        </h2>
        <DispatchHistoryList
          dispatches={dispatches}
          locale={loc}
          reorderBaseHref={`/${loc}/munshi/dispatch`}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-stone-900">
          {loc === 'ur' ? 'میری درج کردہ ادائیگیاں' : 'Payments I Recorded'}
        </h2>
        {payments.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-stone-200 text-stone-500">
            {loc === 'ur' ? 'ابھی تک کوئی ادائیگی درج نہیں کی گئی' : 'No payments recorded yet.'}
          </div>
        ) : (
          <div className="space-y-3">
            {payments.map((payment) => (
              <Card key={payment.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="font-bold text-stone-900">
                    {payment.salesmanName}
                    <span className="text-sm font-medium text-stone-500">
                      {' • '}
                      {payment.type === 'return_credit'
                        ? loc === 'ur' ? 'واپسی کا کریڈٹ' : 'Return credit'
                        : loc === 'ur' ? 'ادائیگی وصول ہوئی' : 'Payment received'}
                    </span>
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
                    {formatDateTime(payment.transactionDate, loc)} • {payment.paymentMethod.replace('_', ' ').toUpperCase()}
                  </p>
                  {payment.notes && <p className="text-sm text-stone-600 mt-1">{payment.notes}</p>}
                </div>
                <span className="text-lg font-extrabold text-green-700">
                  {formatPKR(payment.amount, loc)}
                </span>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
