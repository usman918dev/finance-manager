import React from 'react';

export interface PageHeaderProps {
  title: string;
  titleUrdu?: string;
  description?: string;
  descriptionUrdu?: string;
  locale?: 'en' | 'ur';
  action?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  titleUrdu,
  description,
  descriptionUrdu,
  locale = 'en',
  action,
}) => {
  const displayTitle = locale === 'ur' && titleUrdu ? titleUrdu : title;
  const displayDesc = locale === 'ur' && descriptionUrdu ? descriptionUrdu : description;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
          {displayTitle}
        </h1>
        {displayDesc && (
          <p className="text-stone-500 text-base sm:text-lg mt-1 font-normal">
            {displayDesc}
          </p>
        )}
      </div>
      {action && <div className="flex items-center gap-3 shrink-0">{action}</div>}
    </div>
  );
};
