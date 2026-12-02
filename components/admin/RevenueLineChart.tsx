'use client';

import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

export interface RevenueDataPoint {
  date: string;
  dispatched: number;
  collected: number;
}

export const RevenueLineChart: React.FC<{
  data: RevenueDataPoint[];
  locale?: 'en' | 'ur';
}> = ({ data, locale = 'en' }) => {
  // Format short date for X-axis (e.g. "12 Oct")
  const formattedData = data.map((d) => {
    const parts = d.date.split('-');
    const label = `${parts[2]}/${parts[1]}`;
    return {
      ...d,
      displayDate: label,
    };
  });

  return (
    <div className="w-full h-80 pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formattedData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
          <XAxis
            dataKey="displayDate"
            stroke="#78716c"
            fontSize={12}
            tickLine={false}
          />
          <YAxis
            stroke="#78716c"
            fontSize={12}
            tickLine={false}
            tickFormatter={(val) => `₨${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e7e5e4',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              fontSize: '13px',
              fontWeight: 600,
            }}
            formatter={(value: any) => [`₨ ${new Intl.NumberFormat().format(value)}`, '']}
          />
          <Legend
            wrapperStyle={{ paddingTop: '10px', fontSize: '13px', fontWeight: 600 }}
          />
          <Line
            type="monotone"
            dataKey="dispatched"
            name={locale === 'ur' ? 'روانگی مال (آمدنی)' : 'Dispatched Value'}
            stroke="#f97316"
            strokeWidth={3}
            dot={{ r: 3, fill: '#f97316' }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="collected"
            name={locale === 'ur' ? 'وصول شدہ کیش' : 'Collected Cash'}
            stroke="#16a34a"
            strokeWidth={3}
            dot={{ r: 3, fill: '#16a34a' }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
