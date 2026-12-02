import React from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { InventoryGrid } from '@/components/munshi/InventoryGrid';

export default async function MunshiInventoryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = (locale as 'en' | 'ur') || 'en';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Inventory Overview"
        titleUrdu="مرکزی گودام کا اسٹاک جائزہ"
        description="Monitor real-time stock levels and correct quantities across all bakery categories"
        descriptionUrdu="تمام اشیاء کی موجودہ مقدار کا معائنہ اور ضرورت پڑنے پر درستگی کریں"
        locale={loc}
      />
      <InventoryGrid locale={loc} />
    </div>
  );
}
