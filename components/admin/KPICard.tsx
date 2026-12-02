import React from 'react';
import { Card } from '@/components/ui/Card';
import { formatPKR } from '@/lib/utils/currency';

export interface KPICardProps {
  title: string;
  titleUrdu?: string;
  value: number;
  subtitle?: string;
  subtitleUrdu?: string;
  icon: string;
  accentColor?: 'orange' | 'green' | 'red' | 'blue';
  locale?: 'en' | 'ur';
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  titleUrdu,
  value,
  subtitle,
  subtitleUrdu,
  icon,
  accentColor = 'orange',
  locale = 'en',
}) => {
  const accentBorder = {
    orange: 'border-l-orange-500',
    green: 'border-l-green-600',
    red: 'border-l-red-600',
    blue: 'border-l-blue-600',
  };

  const iconBg = {
    orange: 'bg-orange-100 text-orange-600',
    green: 'bg-green-100 text-green-600',
    red: 'bg-red-100 text-red-600',
    blue: 'bg-blue-100 text-blue-600',
  };

  const displayTitle = locale === 'ur' && titleUrdu ? titleUrdu : title;
  const displaySub = locale === 'ur' && subtitleUrdu ? subtitleUrdu : subtitle;

  return (
    <Card
      elevation="elevated"
      className={`border-l-4 ${accentBorder[accentColor]} flex flex-col justify-between`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
          {displayTitle}
        </span>
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${iconBg[accentColor]}`}
        >
          {icon}
        </div>
      </div>

      <div>
        <span className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight block">
          {formatPKR(value, locale)}
        </span>
        {displaySub && (
          <span className="text-xs sm:text-sm font-medium text-stone-500 mt-1 block">
            {displaySub}
          </span>
        )}
      </div>
    </Card>
  );
};
