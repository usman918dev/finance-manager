'use client';

import React from 'react';

export interface TabItem {
  id: string;
  label: string;
  labelUrdu?: string;
  count?: number;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  locale?: 'en' | 'ur';
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  locale = 'en',
  className = '',
}) => {
  return (
    <div className={`flex flex-wrap gap-2 p-1.5 bg-stone-100 rounded-2xl border border-stone-200/60 ${className}`}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-semibold transition-all duration-200 cursor-pointer ${
              isActive
                ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/20'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <span>{locale === 'ur' && tab.labelUrdu ? tab.labelUrdu : tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  isActive ? 'bg-orange-600 text-white' : 'bg-stone-200 text-stone-700'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
