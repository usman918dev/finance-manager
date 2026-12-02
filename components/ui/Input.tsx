'use client';

import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  prefixElement?: React.ReactNode;
  suffixElement?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      prefixElement,
      suffixElement,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5 text-left rtl:text-right">
        {label && (
          <label
            htmlFor={inputId}
            className="text-stone-700 font-medium text-sm sm:text-base select-none"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {prefixElement && (
            <div className="absolute left-4 rtl:left-auto rtl:right-4 flex items-center pointer-events-none text-stone-400 font-medium">
              {prefixElement}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={`h-[52px] w-full text-base sm:text-lg text-stone-900 bg-white border-2 rounded-xl placeholder:text-stone-400 transition-all duration-200 outline-none ${
              prefixElement ? 'pl-12 rtl:pl-4 rtl:pr-12' : 'px-4'
            } ${suffixElement ? 'pr-12 rtl:pr-4 rtl:pl-12' : 'px-4'} ${
              error
                ? 'border-red-500 focus:border-red-600 focus:ring-4 focus:ring-red-500/10'
                : 'border-stone-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10'
            } ${className}`}
            {...props}
          />
          {suffixElement && (
            <div className="absolute right-4 rtl:right-auto rtl:left-4 flex items-center text-stone-400">
              {suffixElement}
            </div>
          )}
        </div>
        {error && <span className="text-red-600 text-sm font-medium">{error}</span>}
        {helperText && !error && (
          <span className="text-stone-500 text-sm">{helperText}</span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
