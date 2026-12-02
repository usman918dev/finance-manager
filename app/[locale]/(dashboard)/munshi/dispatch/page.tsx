import React from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DispatchForm } from '@/components/munshi/DispatchForm';

export default async function DispatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ reorder?: string | string[] }>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const loc = (locale as 'en' | 'ur') || 'en';
  const reorderDispatchId = typeof query.reorder === 'string' ? query.reorder : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dispatch Goods"
        titleUrdu="مال کی روانگی"
        description="Issue inventory to route salesmen or the ground floor retail shop account"
        descriptionUrdu="روٹ سیلز مین یا دکان کے اکاؤنٹ کو گودام سے مال حوالے کریں"
        locale={loc}
      />
      <DispatchForm locale={loc} initialDispatchId={reorderDispatchId} />
    </div>
  );
}
