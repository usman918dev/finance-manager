'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { useToast } from '@/components/ui/Toast';
import { formatPKR } from '@/lib/utils/currency';
import { formatDateTime } from '@/lib/utils/date';

interface Salesman {
  _id: string;
  name: string;
  nameUrdu: string;
  username: string;
  salesmanType: 'field' | 'shop';
}

interface InventoryItem {
  productId: string;
  productName: string;
  productNameUrdu: string;
  category: string;
  unit: string;
  wholesalePrice: number;
  quantity: number;
}

interface DispatchRow {
  productId: string;
  productName: string;
  unit: string;
  stockAvailable: number;
  wholesalePrice: number;
  quantity: string;
  lineTotal: number;
}

const createEmptyRow = (): DispatchRow => ({
  productId: '',
  productName: '',
  unit: '',
  stockAvailable: 0,
  wholesalePrice: 0,
  quantity: '',
  lineTotal: 0,
});

export const DispatchForm: React.FC<{
  locale: 'en' | 'ur';
  initialDispatchId?: string;
}> = ({ locale, initialDispatchId }) => {
  const t = useTranslations('dispatch');
  const toast = useToast();

  const [salesmen, setSalesmen] = useState<Salesman[]>([]);
  const [selectedRecipientId, setSelectedRecipientId] = useState('');
  const [recipientBalance, setRecipientBalance] = useState<number | null>(null);

  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [inventoryLoaded, setInventoryLoaded] = useState(false);
  const inventoryRef = useRef<InventoryItem[]>([]);
  const [rows, setRows] = useState<DispatchRow[]>([createEmptyRow()]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Invoice modal state
  const [completedDispatch, setCompletedDispatch] = useState<any>(null);

  const loadInventory = useCallback(() => {
    fetch('/api/inventory')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load inventory');
        if (data.inventory) {
          inventoryRef.current = data.inventory;
          setInventory(data.inventory);
          setInventoryLoaded(true);
        }
      })
      .catch((error) => {
        toast.error(error instanceof Error ? error.message : 'Failed to load inventory');
      });
  }, [toast]);

  // Load Salesmen & Inventory
  useEffect(() => {
    fetch('/api/users?role=salesman')
      .then((res) => res.json())
      .then((data) => {
        if (data.users) setSalesmen(data.users);
      });

    loadInventory();
  }, [loadInventory]);

  useEffect(() => {
    if (!initialDispatchId || !inventoryLoaded) return;

    let isCurrentRequest = true;
    const loadReorderDispatch = async () => {
      try {
        const res = await fetch(`/api/dispatches/${encodeURIComponent(initialDispatchId)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load dispatch');
        if (!isCurrentRequest) return;

        const dispatch = data.dispatch;
        const recipientId = typeof dispatch?.recipientId === 'string'
          ? dispatch.recipientId
          : dispatch?.recipientId?._id;
        if (!recipientId) throw new Error('Dispatch recipient could not be found');

        const dispatchRows = (dispatch.items ?? []).flatMap((item: {
          productId: string | { _id: string };
          quantity: number;
        }) => {
          const productId = typeof item.productId === 'string'
            ? item.productId
            : item.productId?._id;
          const inv = inventoryRef.current.find((entry) => entry.productId === productId);
          if (!inv) return [];

          const quantity = Number(item.quantity) || 0;
          return [{
            productId: inv.productId,
            productName: locale === 'ur' ? inv.productNameUrdu : inv.productName,
            unit: inv.unit,
            stockAvailable: inv.quantity,
            wholesalePrice: inv.wholesalePrice,
            quantity: String(item.quantity),
            lineTotal: quantity * inv.wholesalePrice,
          }];
        });

        if (dispatchRows.length === 0) {
          throw new Error('No active products from this dispatch are available to reorder');
        }

        setRows(dispatchRows);
        setNotes(dispatch.notes || '');
        setSelectedRecipientId(recipientId);
      } catch (error) {
        if (isCurrentRequest) {
          toast.error(error instanceof Error ? error.message : 'Failed to load dispatch');
        }
      }
    };

    void loadReorderDispatch();
    return () => {
      isCurrentRequest = false;
    };
  }, [initialDispatchId, inventoryLoaded, locale, toast]);

  // When recipient changes, load current balance
  useEffect(() => {
    if (!selectedRecipientId) {
      return;
    }

    fetch(`/api/ledgers/${selectedRecipientId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.summary) {
          setRecipientBalance(data.summary.outstandingBalance);
        }
      })
      .catch(() => setRecipientBalance(null));
  }, [selectedRecipientId]);

  const handleRecipientChange = (recipientId: string) => {
    setRows([createEmptyRow()]);
    setRecipientBalance(null);
    setNotes('');
    setSelectedRecipientId(recipientId);
  };

  const handleProductChange = (index: number, productId: string) => {
    const inv = inventory.find((i) => i.productId === productId);
    const updated = [...rows];
    if (inv) {
      const qtyNum = Number(updated[index].quantity) || 0;
      updated[index] = {
        ...updated[index],
        productId: inv.productId,
        productName: locale === 'ur' ? inv.productNameUrdu : inv.productName,
        unit: inv.unit,
        stockAvailable: inv.quantity,
        wholesalePrice: inv.wholesalePrice,
        lineTotal: qtyNum * inv.wholesalePrice,
      };
    } else {
      updated[index] = {
        productId: '',
        productName: '',
        unit: '',
        stockAvailable: 0,
        wholesalePrice: 0,
        quantity: '',
        lineTotal: 0,
      };
    }
    setRows(updated);
  };

  const handleQuantityChange = (index: number, qtyStr: string) => {
    const updated = [...rows];
    const qtyNum = Number(qtyStr) || 0;
    updated[index].quantity = qtyStr;
    updated[index].lineTotal = qtyNum * updated[index].wholesalePrice;
    setRows(updated);
  };

  const addRow = () => {
    setRows([
      ...rows,
      {
        productId: '',
        productName: '',
        unit: '',
        stockAvailable: 0,
        wholesalePrice: 0,
        quantity: '',
        lineTotal: 0,
      },
    ]);
  };

  const removeRow = (index: number) => {
    if (rows.length === 1) return;
    setRows(rows.filter((_, i) => i !== index));
  };

  const grandTotal = rows.reduce((sum, r) => sum + r.lineTotal, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedRecipientId) {
      toast.warning(locale === 'ur' ? 'برائے مہربانی وصول کنندہ منتخب کریں' : 'Please select a recipient');
      return;
    }

    const validRows = rows.filter((r) => r.productId && Number(r.quantity) > 0);
    if (validRows.length === 0) {
      toast.warning(locale === 'ur' ? 'کم از کم ایک پروڈکٹ اور درست مقدار منتخب کریں' : 'Please add at least one item');
      return;
    }

    // Let the Munshi proceed while clearly warning about any stock shortfall.
    for (const r of validRows) {
      if (Number(r.quantity) > r.stockAvailable) {
        toast.warning(
          locale === 'ur'
            ? `"${r.productName}" کا اسٹاک ناکافی ہے۔ دستیاب: ${r.stockAvailable}، روانگی پھر بھی بنائی جا سکتی ہے۔`
            : `Low stock for "${r.productName}". Available: ${r.stockAvailable}. You can still create this dispatch.`
        );
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        recipientId: selectedRecipientId,
        items: validRows.map((r) => ({
          productId: r.productId,
          productName: r.productName,
          quantity: Number(r.quantity),
          unit: r.unit,
          wholesalePrice: r.wholesalePrice,
          lineTotal: r.lineTotal,
        })),
        notes,
      };

      const res = await fetch('/api/dispatches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create dispatch');
      }

      toast.success(
        locale === 'ur'
          ? `روانگی نمبر #${data.dispatch.dispatchNumber} کامیابی سے تیار ہو گئی`
          : `Dispatch #${data.dispatch.dispatchNumber} created successfully`
      );

      setCompletedDispatch(data.dispatch);
      loadInventory();

      // Reset form
      setRows([createEmptyRow()]);
      setNotes('');
    } catch (err: any) {
      toast.error(err.message || 'Error creating dispatch');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <Card elevation="elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>🚚</span>
            <span>{locale === 'ur' ? 'مال کی نئی روانگی کا اندراج' : 'Create New Stock Dispatch'}</span>
          </CardTitle>
          <p className="text-stone-500 text-base">
            {locale === 'ur'
              ? 'کسی بھی سیلز مین یا دکان کے اکاؤنٹ کو گودام سے مال حوالے کریں'
              : 'Dispatch bakery stock to route salesmen or the retail shop floor account.'}
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Recipient Selection & Current Balance */}
            <div className="p-5 rounded-2xl bg-orange-50/60 border border-orange-200/80 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                  {locale === 'ur' ? 'وصول کنندہ (سیلز مین / دکان)' : 'Recipient (Salesman / Shop)'}
                </label>
                <select
                  value={selectedRecipientId}
                  onChange={(e) => handleRecipientChange(e.target.value)}
                  required
                  className="h-12 w-full px-4 text-base font-bold text-stone-900 bg-white border-2 border-orange-300 rounded-xl outline-none focus:border-orange-500 cursor-pointer"
                >
                  <option value="">{locale === 'ur' ? '-- وصول کنندہ منتخب کریں --' : '-- Choose Recipient --'}</option>
                  {salesmen.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.salesmanType === 'shop' ? '🏪 [SHOP] ' : '🚚 [FIELD] '}
                      {locale === 'ur' ? s.nameUrdu : s.name} (@{s.username})
                    </option>
                  ))}
                </select>
              </div>

              {selectedRecipientId && (
                <div className="p-4 rounded-xl bg-white border border-stone-200 flex flex-col justify-center">
                  <span className="text-xs font-semibold text-stone-500">
                    {locale === 'ur' ? 'موجودہ واجب الادا بیلنس' : 'Current Outstanding Balance'}
                  </span>
                  <span
                    className={`text-2xl font-extrabold ${
                      (recipientBalance || 0) > 0 ? 'text-red-600' : 'text-green-600'
                    }`}
                  >
                    {recipientBalance !== null ? formatPKR(recipientBalance, locale) : 'Loading...'}
                  </span>
                </div>
              )}
            </div>

            {/* Product Rows Table */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider">
                {locale === 'ur' ? 'روانگی کی اشیاء' : 'Dispatched Items'}
              </label>

              {rows.map((row, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                >
                  {/* Product Dropdown */}
                  <div className="sm:col-span-4">
                    {/* <label className="block text-xs text-stone-500 mb-1 font-medium">
                      {locale === 'ur' ? 'پروڈکٹ' : 'Product'}
                    </label> */}
                    <select
                      value={row.productId}
                      onChange={(e) => handleProductChange(idx, e.target.value)}
                      required
                      className="h-11 w-full px-3 text-sm font-semibold text-stone-900 bg-white border border-stone-200 rounded-xl outline-none focus:border-orange-500"
                    >
                      <option value="">{locale === 'ur' ? '-- منتخب کریں --' : '-- Select --'}</option>
                      {inventory.map((inv) => (
                        <option key={inv.productId} value={inv.productId}>
                          {locale === 'ur' ? inv.productNameUrdu : inv.productName} 
                          {/* (اسٹاک: {inv.quantity} {inv.unit}) */}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Stock Available */}
                  {/* <div className="sm:col-span-2">
                    <label className="block text-xs text-stone-500 mb-1 font-medium">
                      {locale === 'ur' ? 'دستیاب اسٹاک' : 'Available'}
                    </label>
                    <div
                      className={`h-11 px-3 rounded-xl border flex items-center justify-center font-bold text-sm ${
                        row.stockAvailable <= 0
                          ? 'bg-red-50 text-red-600 border-red-200'
                          : row.stockAvailable <= 20
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-stone-100 text-stone-700 border-stone-200'
                      }`}
                    >
                      {row.stockAvailable} {row.unit}
                    </div>
                  </div> */}

                  {/* Dispatch Qty */}
                  <div className="sm:col-span-2">
                    {/* <label className="block text-xs text-stone-500 mb-1 font-medium">
                      {locale === 'ur' ? 'روانگی مقدار' : 'Quantity'}
                    </label> */}
                    <input
                      type="number"
                      step="any"
                      min="0.1"
                      placeholder="0"
                      value={row.quantity}
                      onChange={(e) => handleQuantityChange(idx, e.target.value)}
                      required
                      className="h-11 w-full px-3 text-base font-bold text-stone-900 bg-white border-2 border-stone-200 rounded-xl outline-none focus:border-orange-500"
                    />
                    {/* {row.productId && row.stockAvailable <= 0 && (
                      <p className="mt-1 text-xs font-semibold text-amber-700">
                        {locale === 'ur'
                          ? 'اسٹاک موجود نہیں، روانگی پھر بھی بنائی جا سکتی ہے۔'
                          : 'Out of stock. You can still create this dispatch.'}
                      </p>
                    )}
                    {row.productId && row.stockAvailable > 0 && Number(row.quantity) > row.stockAvailable && (
                      <p className="mt-1 text-xs font-semibold text-amber-700">
                        {locale === 'ur'
                          ? `اسٹاک سے ${Number(row.quantity) - row.stockAvailable} ${row.unit} زیادہ۔ روانگی پھر بھی بنائی جا سکتی ہے۔`
                          : `${Number(row.quantity) - row.stockAvailable} ${row.unit} over available stock. Dispatch is still allowed.`}
                      </p>
                    )} */}
                  </div>

                  {/* Unit Price */}
                  <div className="sm:col-span-2">
                    {/* <label className="block text-xs text-stone-500 mb-1 font-medium">
                      {locale === 'ur' ? 'ہول سیل ریٹ' : 'Wholesale'}
                    </label> */}
                    <div className="h-11 px-3 rounded-xl bg-stone-100 border border-stone-200 flex items-center font-semibold text-stone-700 text-sm">
                      ₨ {row.wholesalePrice}
                    </div>
                  </div>

                  {/* Line Total & Remove */}
                  <div className="sm:col-span-2 flex items-center justify-between gap-2">
                    <div>
                      {/* <label className="block text-xs text-stone-500 mb-1 font-medium">
                        {locale === 'ur' ? 'کل' : 'Total'}
                      </label> */}
                      <div className="font-extrabold text-stone-900 text-base">
                        ₨ {row.lineTotal}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      disabled={rows.length === 1}
                      className="h-10 w-10 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl flex items-center justify-center font-bold disabled:opacity-20"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addRow}
              leftIcon={<span>➕</span>}
            >
              {t('addProduct')}
            </Button>

            {/* Notes & Grand Total Bar */}
            <div className="pt-4 border-t border-stone-200 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                  {locale === 'ur' ? 'اضافی نوٹ (اختیاری)' : 'Notes / Remarks (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder={locale === 'ur' ? 'کوئی خاص تفصیل...' : 'Vehicle number, special instructions...'}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="h-12 w-full px-4 text-base text-stone-900 bg-white border border-stone-200 rounded-xl outline-none focus:border-orange-500"
                />
              </div>

              <div className="p-4 rounded-2xl bg-stone-900 text-white flex items-center justify-between">
                <div>
                  <span className="text-xs text-stone-400 uppercase font-bold tracking-wider block">
                    {t('grandTotal')}
                  </span>
                  <span className="text-3xl font-extrabold text-orange-400">
                    {formatPKR(grandTotal, locale)}
                  </span>
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={submitting}
                  leftIcon={<span>🚚</span>}
                >
                  {t('createDispatch')}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Invoice Modal for Completed Dispatch */}
      {completedDispatch && (
        <Dialog
          isOpen={!!completedDispatch}
          onClose={() => setCompletedDispatch(null)}
          title={`Invoice #${completedDispatch.dispatchNumber}`}
          maxWidth="lg"
        >
          <div className="space-y-6 text-stone-900">
            <div className="p-4 bg-orange-50 rounded-2xl border border-orange-200 flex justify-between items-center">
              <div>
                <h4 className="font-bold text-lg text-orange-900">MyBakery — Dispatch Invoice</h4>
                <p className="text-xs text-orange-700">
                  {formatDateTime(completedDispatch.dispatchedAt, locale)}
                </p>
              </div>
              <span className="text-xl font-black text-orange-600">
                #{completedDispatch.dispatchNumber}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500 font-semibold">
                    <th className="py-2 text-left rtl:text-right">Product</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right rtl:text-left">Price</th>
                    <th className="py-2 text-right rtl:text-left">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-150">
                  {completedDispatch.items?.map((it: any, i: number) => (
                    <tr key={i} className="py-2">
                      <td className="py-2 font-medium">{it.productName}</td>
                      <td className="py-2 text-center font-bold">
                        {it.quantity} {it.unit}
                      </td>
                      <td className="py-2 text-right rtl:text-left">₨ {it.wholesalePrice}</td>
                      <td className="py-2 text-right rtl:text-left font-bold">₨ {it.lineTotal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-stone-100 rounded-xl flex justify-between items-center font-extrabold text-xl">
              <span>Grand Total:</span>
              <span className="text-orange-600">{formatPKR(completedDispatch.totalValue, locale)}</span>
            </div>

            <div className="flex justify-end gap-3 no-print">
              <Button variant="outline" onClick={() => window.print()}>
                🖨️ {locale === 'ur' ? 'پرنٹ کریں' : 'Print'}
              </Button>
              <Button variant="primary" onClick={() => setCompletedDispatch(null)}>
                {locale === 'ur' ? 'بند کریں' : 'Done'}
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
};
