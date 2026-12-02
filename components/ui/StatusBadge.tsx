import React from 'react';
import { Badge } from './Badge';

export interface StatusBadgeProps {
  status: 'cleared' | 'in_debt' | 'credit' | 'pending' | 'confirmed' | 'returned' | 'active' | 'inactive';
  locale?: 'en' | 'ur';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, locale = 'en' }) => {
  const configs: Record<
    string,
    { labelEn: string; labelUr: string; variant: 'success' | 'danger' | 'info' | 'warning' | 'neutral' }
  > = {
    cleared:   { labelEn: 'Cleared', labelUr: 'صاف', variant: 'success' },
    in_debt:   { labelEn: 'In Debt', labelUr: 'قرض میں', variant: 'danger' },
    credit:    { labelEn: 'In Credit', labelUr: 'کریڈٹ', variant: 'info' },
    pending:   { labelEn: 'Pending', labelUr: 'زیر التواء', variant: 'warning' },
    confirmed: { labelEn: 'Confirmed', labelUr: 'تصدیق شدہ', variant: 'success' },
    returned:  { labelEn: 'Returned', labelUr: 'واپس شدہ', variant: 'danger' },
    active:    { labelEn: 'Active', labelUr: 'فعال', variant: 'success' },
    inactive:  { labelEn: 'Inactive', labelUr: 'غیر فعال', variant: 'neutral' },
  };

  const config = configs[status] || {
    labelEn: status,
    labelUr: status,
    variant: 'neutral',
  };

  return (
    <Badge variant={config.variant} size="md">
      <span
        className={`inline-block w-2 h-2 rounded-full ${
          config.variant === 'success'
            ? 'bg-green-600'
            : config.variant === 'danger'
            ? 'bg-red-600'
            : config.variant === 'info'
            ? 'bg-blue-600'
            : config.variant === 'warning'
            ? 'bg-amber-600'
            : 'bg-stone-500'
        }`}
      />
      {locale === 'ur' ? config.labelUr : config.labelEn}
    </Badge>
  );
};
