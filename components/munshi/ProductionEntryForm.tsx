'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';

interface ProductItem {
  _id: string;
  name: string;
  nameUrdu: string;
  unit: string;
  category: string;
}

interface EntryRow {
  productId: string;
  quantity: string;
  unit: string;
}

export const ProductionEntryForm: React.FC<{ locale: 'en' | 'ur' }> = ({ locale }) => {
  const t = useTranslations('inventory');
  const tCommon = useTranslations('common');
  const toast = useToast();

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [rows, setRows] = useState<EntryRow[]>([{ productId: '', quantity: '', unit: '' }]);

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        if (data.products) setProducts(data.products);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoadingProducts(false));
  }, []);

  const handleProductChange = (index: number, productId: string) => {
    const prod = products.find((p) => p._id === productId);
    const updated = [...rows];
    updated[index].productId = productId;
    updated[index].unit = prod ? prod.unit : '';
    setRows(updated);
  };

  const handleQuantityChange = (index: number, qty: string) => {
    const updated = [...rows];
    updated[index].quantity = qty;
    setRows(updated);
  };

  const addRow = () => {
    setRows([...rows, { productId: '', quantity: '', unit: '' }]);
  };

  const removeRow = (index: number) => {
    if (rows.length === 1) return;
    setRows(rows.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validItems = rows
      .filter((r) => r.productId && Number(r.quantity) > 0)
      .map((r) => ({
        productId: r.productId,
        quantity: Number(r.quantity),
      }));

    if (validItems.length === 0) {
      toast.warning(locale === 'ur' ? 'برائے مہربانی کم از کم ایک پروڈکٹ اور مقدار منتخب کریں' : 'Please select at least one product with valid quantity');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/inventory/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: validItems }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to add production');
      }

      toast.success(
        locale === 'ur'
          ? `کامیابی سے ${data.count} پروڈکٹس کا اسٹاک شامل کر دیا گیا`
          : `Successfully added ${data.count} product(s) to inventory`
      );

      // Reset rows
      setRows([{ productId: '', quantity: '', unit: '' }]);
    } catch (err: any) {
      toast.error(err.message || 'Error saving production entry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card elevation="elevated" className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span>📥</span>
          <span>{locale === 'ur' ? 'پیداواری مال کا گودام میں اندراج' : 'Upper Floor Inbound Production Entry'}</span>
        </CardTitle>
        <p className="text-stone-500 text-base">
          {locale === 'ur'
            ? 'بیکری کے اوپر والے فلور سے آنے والا تیار مال گودام کے اسٹاک میں شامل کریں'
            : 'Log newly baked goods arriving from the upper floor directly into ground floor inventory.'}
        </p>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {rows.map((row, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col md:flex-row items-center gap-4"
              >
                <div className="w-full md:flex-1">
                  <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                    {locale === 'ur' ? 'پروڈکٹ منتخب کریں' : 'Select Product'}
                  </label>
                  <select
                    value={row.productId}
                    onChange={(e) => handleProductChange(idx, e.target.value)}
                    required
                    className="h-12 w-full px-4 text-base font-semibold text-stone-900 bg-white border-2 border-stone-200 rounded-xl outline-none focus:border-orange-500 cursor-pointer"
                  >
                    <option value="">{locale === 'ur' ? '-- پروڈکٹ منتخب کریں --' : '-- Choose Product --'}</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {locale === 'ur' ? p.nameUrdu : p.name} ({p.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="w-full md:w-44">
                  <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                    {locale === 'ur' ? 'مقدار' : 'Quantity'}
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0.1"
                    placeholder="0.00"
                    value={row.quantity}
                    onChange={(e) => handleQuantityChange(idx, e.target.value)}
                    required
                    className="h-12 w-full px-4 text-lg font-bold text-stone-900 bg-white border-2 border-stone-200 rounded-xl outline-none focus:border-orange-500"
                  />
                </div>

                <div className="w-full md:w-28">
                  <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                    {locale === 'ur' ? 'اکائی' : 'Unit'}
                  </label>
                  <div className="h-12 px-4 rounded-xl bg-stone-200/60 border border-stone-300 flex items-center justify-center font-bold text-stone-700">
                    {row.unit || '—'}
                  </div>
                </div>

                <div className="self-end md:self-center pt-2 md:pt-6">
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    disabled={rows.length === 1}
                    className="h-12 w-12 rounded-xl text-stone-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center font-bold text-lg disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    title="Remove item"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-stone-200">
            <Button
              type="button"
              variant="outline"
              onClick={addRow}
              leftIcon={<span>➕</span>}
            >
              {t('addMoreItem')}
            </Button>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={submitting}
              leftIcon={<span>✓</span>}
            >
              {t('confirmAdd')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
