'use client';

import React, { useState } from 'react';
import { formatPKR } from '@/lib/utils/currency';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { PaymentForm } from '@/components/munshi/PaymentForm';

export interface LedgerRow {
  _id: string;
  name: string;
  nameUrdu: string;
  username: string;
  salesmanType: 'field' | 'shop';
  phone?: string;
  totalDispatched: number;
  totalPaid: number;
  outstandingBalance: number;
  status: 'cleared' | 'in_debt' | 'credit';
  lastDispatchDate?: string;
  lastPaymentDate?: string;
}

export const OutstandingLedgerTable: React.FC<{
  ledgers: LedgerRow[];
  locale?: 'en' | 'ur';
  onRefresh?: () => void;
}> = ({ ledgers, locale = 'en', onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'in_debt' | 'cleared' | 'credit'>('all');

  // Modal states
  const [selectedLedgerId, setSelectedLedgerId] = useState<string | null>(null);
  const [historyData, setHistoryData] = useState<any>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Shortcut payment dialog
  const [payingSalesman, setPayingSalesman] = useState<LedgerRow | null>(null);

  const filtered = ledgers.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.nameUrdu.includes(searchTerm) ||
      item.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const openHistory = async (row: LedgerRow) => {
    setSelectedLedgerId(row._id);
    setLoadingHistory(true);
    try {
      const res = await fetch(`/api/ledgers/${row._id}`);
      if (res.ok) {
        const data = await res.json();
        setHistoryData(data);
      }
    } finally {
      setLoadingHistory(false);
    }
  };

  const exportCSV = () => {
    const headers = 'Name,Username,Type,Total Dispatched,Total Paid,Outstanding Balance,Status\n';
    const rows = filtered
      .map(
        (l) =>
          `"${l.name}","${l.username}","${l.salesmanType}",${l.totalDispatched},${l.totalPaid},${l.outstandingBalance},"${l.status}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mybakery_ledgers_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-4">
      {/* Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <span className="absolute left-3.5 rtl:left-auto rtl:right-3.5 top-3 text-stone-400">
            🔍
          </span>
          <input
            type="text"
            placeholder={locale === 'ur' ? 'سیلز مین کا نام تلاش کریں...' : 'Search salesman name...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-11 w-full pl-10 rtl:pl-4 rtl:pr-10 text-sm bg-white border border-stone-200 rounded-xl outline-none focus:border-orange-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="h-11 px-3 text-sm font-semibold bg-white border border-stone-200 rounded-xl outline-none cursor-pointer"
          >
            <option value="all">{locale === 'ur' ? 'تمام کھاتے' : 'All Accounts'}</option>
            <option value="in_debt">{locale === 'ur' ? 'قرض میں (In Debt)' : 'In Debt'}</option>
            <option value="cleared">{locale === 'ur' ? 'صاف (Cleared)' : 'Cleared'}</option>
            <option value="credit">{locale === 'ur' ? 'کریڈٹ (Credit)' : 'In Credit'}</option>
          </select>

          <Button variant="outline" size="sm" onClick={exportCSV} leftIcon={<span>📥</span>}>
            CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()} leftIcon={<span>🖨️</span>}>
            {locale === 'ur' ? 'پرنٹ' : 'Print'}
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
        <table className="w-full text-left rtl:text-right border-collapse text-sm">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-bold uppercase text-xs">
            <tr>
              <th className="py-4 px-5">{locale === 'ur' ? 'سیلز مین / دکان' : 'Salesman / Account'}</th>
              <th className="py-4 px-4">{locale === 'ur' ? 'قسم' : 'Type'}</th>
              <th className="py-4 px-4">{locale === 'ur' ? 'کل روانگی' : 'Dispatched'}</th>
              <th className="py-4 px-4">{locale === 'ur' ? 'کل وصولی' : 'Paid'}</th>
              <th className="py-4 px-4">{locale === 'ur' ? 'واجب الادا' : 'Outstanding'}</th>
              <th className="py-4 px-4">{locale === 'ur' ? 'حالت' : 'Status'}</th>
              <th className="py-4 px-4 text-center">{locale === 'ur' ? 'کارروائی' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-150">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-stone-500">
                  {locale === 'ur' ? 'کوئی کھاتہ نہیں ملا' : 'No ledgers found'}
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr
                  key={row._id}
                  className="hover:bg-stone-50/80 transition-colors h-14"
                >
                  <td className="py-3 px-5">
                    <button
                      onClick={() => openHistory(row)}
                      className="text-left rtl:text-right font-extrabold text-stone-900 hover:text-orange-600 cursor-pointer"
                    >
                      {locale === 'ur' ? row.nameUrdu : row.name}
                      <span className="text-xs text-stone-400 block font-normal">
                        @{row.username} {row.phone && `• ${row.phone}`}
                      </span>
                    </button>
                  </td>

                  <td className="py-3 px-4 font-semibold text-stone-600">
                    {row.salesmanType === 'shop' ? '🏪 Shop' : '🚚 Field'}
                  </td>

                  <td className="py-3 px-4 font-bold text-stone-800">
                    {formatPKR(row.totalDispatched, locale)}
                  </td>

                  <td className="py-3 px-4 font-bold text-green-700">
                    {formatPKR(row.totalPaid, locale)}
                  </td>

                  <td className="py-3 px-4">
                    <span
                      className={`text-base font-black ${
                        row.outstandingBalance > 0
                          ? 'text-red-600'
                          : row.outstandingBalance < 0
                          ? 'text-blue-600'
                          : 'text-green-600'
                      }`}
                    >
                      {formatPKR(Math.abs(row.outstandingBalance), locale)}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <StatusBadge status={row.status} locale={locale} />
                  </td>

                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openHistory(row)}
                        className="text-xs h-9 px-3"
                      >
                        👁️ {locale === 'ur' ? 'تفصیل' : 'View'}
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setPayingSalesman(row)}
                        className="text-xs h-9 px-3"
                      >
                        💰 {locale === 'ur' ? 'ادائیگی' : 'Pay'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* History Drawer / Modal */}
      {selectedLedgerId && (
        <Dialog
          isOpen={!!selectedLedgerId}
          onClose={() => {
            setSelectedLedgerId(null);
            setHistoryData(null);
          }}
          title={
            historyData
              ? `${locale === 'ur' ? historyData.user?.nameUrdu : historyData.user?.name} — Ledger Statement`
              : 'Ledger Statement'
          }
          maxWidth="lg"
        >
          {loadingHistory || !historyData ? (
            <div className="p-8 text-center text-stone-500">Loading ledger timeline...</div>
          ) : (
            <div className="space-y-5">
              <div className="p-4 bg-stone-100 rounded-2xl grid grid-cols-3 gap-2 text-center">
                <div>
                  <span className="text-xs text-stone-500 block uppercase font-bold">Dispatched</span>
                  <span className="text-lg font-bold text-orange-600">
                    {formatPKR(historyData.summary.totalDispatched, locale)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-stone-500 block uppercase font-bold">Paid</span>
                  <span className="text-lg font-bold text-green-600">
                    {formatPKR(historyData.summary.totalPaid, locale)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-stone-500 block uppercase font-bold">Outstanding</span>
                  <span className="text-lg font-black text-red-600">
                    {formatPKR(historyData.summary.outstandingBalance, locale)}
                  </span>
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto space-y-2.5">
                {historyData.timeline.length === 0 ? (
                  <p className="text-center py-4 text-stone-400">No activity recorded yet.</p>
                ) : (
                  historyData.timeline.map((entry: any) => (
                    <div
                      key={entry.id}
                      className={`p-3 rounded-xl border flex items-center justify-between text-sm ${
                        entry.type === 'dispatch'
                          ? 'bg-orange-50/50 border-orange-200'
                          : 'bg-green-50/50 border-green-200'
                      }`}
                    >
                      <div>
                        <span className="font-bold text-stone-900 block">{entry.description}</span>
                        <span className="text-xs text-stone-500">
                          {new Date(entry.date).toLocaleDateString()}
                          {entry.method && ` • ${entry.method}`}
                        </span>
                      </div>
                      <div className="text-right rtl:text-left">
                        <span
                          className={`font-black ${
                            entry.type === 'dispatch' ? 'text-orange-600' : 'text-green-600'
                          }`}
                        >
                          {entry.type === 'dispatch'
                            ? `+₨ ${entry.debit}`
                            : `-₨ ${entry.credit}`}
                        </span>
                        <span className="text-xs text-stone-500 block">
                          Bal: ₨ {entry.runningBalance}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </Dialog>
      )}

      {/* Record Payment Shortcut Modal */}
      {payingSalesman && (
        <Dialog
          isOpen={!!payingSalesman}
          onClose={() => setPayingSalesman(null)}
          title={`Record Payment — ${payingSalesman.name}`}
          maxWidth="md"
        >
          <PaymentForm locale={locale} />
        </Dialog>
      )}
    </div>
  );
};
