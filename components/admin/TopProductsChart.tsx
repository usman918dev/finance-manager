'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

export interface TopProductItem {
  _id: string;
  name: string;
  unit: string;
  totalQuantity: number;
  totalRevenue: number;
}

export const TopProductsChart: React.FC<{
  data: TopProductItem[];
  locale?: 'en' | 'ur';
}> = ({ data, locale = 'en' }) => {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
        >
          <XAxis
            type="number"
            stroke="#78716c"
            fontSize={12}
            tickFormatter={(v) => `₨${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
          />
          <YAxis
            type="category"
            dataKey="name"
            stroke="#1c1917"
            fontSize={12}
            width={120}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e7e5e4',
              fontSize: '13px',
              fontWeight: 600,
            }}
            formatter={(value: any, name: any, item: any) => [
              `₨ ${new Intl.NumberFormat().format(value)} (${item.payload.totalQuantity} ${item.payload.unit})`,
              locale === 'ur' ? 'کل فروخت' : 'Revenue',
            ]}
          />
          <Bar dataKey="totalRevenue" fill="#f97316" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
