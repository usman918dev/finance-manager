import React from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { PaymentForm } from '@/components/munshi/PaymentForm';

export default async function MunshiPaymentsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = (locale as 'en' | 'ur') || 'en';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Record Payment Received"
        titleUrdu="وصول شدہ رقم کا اندراج"
        description="Log payments handed over by salesmen or daily retail cash from the shop account"
        descriptionUrdu="سیلز مین یا دکان کی طرف سے جمع کروائی گئی کیش رقم کو ان کے کھاتے میں کریڈٹ کریں"
        locale={loc}
      />
      <PaymentForm locale={loc} />
    </div>
  );
}
