import React from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { ProductionEntryForm } from '@/components/munshi/ProductionEntryForm';

export default async function ProductionEntryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = (locale as 'en' | 'ur') || 'en';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Production Entry"
        titleUrdu="پیداواری مال کا اندراج"
        description="Receive freshly baked products arriving from upper baking floor into ground inventory"
        descriptionUrdu="اوپر والے فلور سے آنے والی تازہ اشیاء کا مرکزی گودام میں اندراج کریں"
        locale={loc}
      />
      <ProductionEntryForm locale={loc} />
    </div>
  );
}
