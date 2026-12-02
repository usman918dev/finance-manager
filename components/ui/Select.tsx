'use client';

import React from 'react';

export interface SelectOption {
  value: string;
  label: string;
  labelUrdu?: string;
  sublabel?: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
  locale?: 'en' | 'ur';
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, error, locale = 'en', className = '', id, ...props }, ref) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5 text-left rtl:text-right">
        {label && (
          <label htmlFor={selectId} className="text-stone-700 font-medium text-sm sm:text-base select-none">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            id={selectId}
            ref={ref}
            className={`h-[52px] w-full appearance-none px-4 pr-10 rtl:pr-4 rtl:pl-10 text-base sm:text-lg text-stone-900 bg-white border-2 rounded-xl transition-all duration-200 outline-none cursor-pointer ${
              error
                ? 'border-red-500 focus:border-red-600 focus:ring-4 focus:ring-red-500/10'
                : 'border-stone-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10'
            } ${className}`}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {locale === 'ur' && opt.labelUrdu ? opt.labelUrdu : opt.label}
                {opt.sublabel ? ` (${opt.sublabel})` : ''}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-4 rtl:right-auto rtl:left-4 flex items-center text-stone-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        {error && <span className="text-red-600 text-sm font-medium">{error}</span>}
      </div>
    );
  }
);

Select.displayName = 'Select';
