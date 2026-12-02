'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { useToast } from '@/components/ui/Toast';
import { Tabs } from '@/components/ui/Tabs';

interface InventoryItem {
  _id: string | null;
  productId: string;
  productName: string;
  productNameUrdu: string;
  category: 'sweets' | 'bread' | 'savory' | 'other';
  unit: string;
  wholesalePrice: number;
  retailPrice: number;
  quantity: number;
}

export const InventoryGrid: React.FC<{ locale: 'en' | 'ur' }> = ({ locale }) => {
  const t = useTranslations('inventory');
  const toast = useToast();

  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Edit stock dialog
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [editQty, setEditQty] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchInventory = () => {
    setLoading(true);
    fetch('/api/inventory')
      .then((res) => res.json())
      .then((data) => {
        if (data.inventory) setItems(data.inventory);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleOpenEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setEditQty(String(item.quantity));
  };

  const handleSaveCorrection = async () => {
    if (!editingItem || !editingItem._id) {
      // If no inventory record exists yet, add via add endpoint
      if (editingItem && !editingItem._id) {
        setSavingEdit(true);
        try {
          const res = await fetch('/api/inventory/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              productId: editingItem.productId,
              quantity: Number(editQty) || 0,
            }),
          });
          if (!res.ok) throw new Error('Failed to set initial stock');
          toast.success(locale === 'ur' ? 'اسٹاک اپ ڈیٹ ہو گیا' : 'Stock updated');
          setEditingItem(null);
          fetchInventory();
        } catch (e: any) {
          toast.error(e.message);
        } finally {
          setSavingEdit(false);
        }
      }
      return;
    }

    setSavingEdit(true);
    try {
      const res = await fetch(`/api/inventory/${editingItem._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: Number(editQty) }),
      });

      if (!res.ok) throw new Error('Failed to correct stock');

      toast.success(locale === 'ur' ? 'اسٹاک کی درستگی محفوظ کر لی گئی' : 'Stock quantity corrected');
      setEditingItem(null);
      fetchInventory();
    } catch (err: any) {
      toast.error(err.message || 'Error updating stock');
    } finally {
      setSavingEdit(false);
    }
  };

  // Filter items
  const filtered = items.filter((item) => {
    const matchesSearch =
      item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.productNameUrdu.includes(searchTerm);
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [
    { id: 'all', label: 'All Products', labelUrdu: 'تمام اشیاء' },
    { id: 'sweets', label: 'Sweets', labelUrdu: 'مٹھائی' },
    { id: 'bread', label: 'Bread & Bakery', labelUrdu: 'ڈبل روٹی / بیکری' },
    { id: 'savory', label: 'Savory & Patties', labelUrdu: 'نمکین اشیاء' },
    { id: 'other', label: 'Other', labelUrdu: 'دیگر' },
  ];

  return (
    <div className="space-y-6">
      {/* Search and Category Filters */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        <div className="relative flex-1 max-w-md">
          <span className="absolute left-4 rtl:left-auto rtl:right-4 top-3 text-stone-400 text-lg">
            🔍
          </span>
          <input
            type="text"
            placeholder={locale === 'ur' ? 'نام یا کیٹیگری سے تلاش کریں...' : 'Search product name...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-12 w-full pl-12 rtl:pl-4 rtl:pr-12 text-base text-stone-900 bg-white border border-stone-200 rounded-xl outline-none focus:border-orange-500"
          />
        </div>

        <Tabs
          tabs={categories}
          activeTab={selectedCategory}
          onChange={setSelectedCategory}
          locale={locale}
        />
      </div>

      {/* Grid of Product Stock Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 bg-stone-200/60 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-stone-200">
          <span className="text-4xl">📦</span>
          <h4 className="text-xl font-bold text-stone-800 mt-2">
            {locale === 'ur' ? 'کوئی پروڈکٹ نہیں ملی' : 'No Products Found'}
          </h4>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const isOut = item.quantity <= 0;
            const isLow = item.quantity > 0 && item.quantity <= 20;

            const statusDot = isOut
              ? 'bg-red-500'
              : isLow
              ? 'bg-amber-500'
              : 'bg-green-500';

            const statusLabel = isOut
              ? locale === 'ur' ? 'ختم' : 'Out of Stock'
              : isLow
              ? locale === 'ur' ? 'کم اسٹاک' : 'Low Stock'
              : locale === 'ur' ? 'دستیاب' : 'In Stock';

            return (
              <Card
                key={item.productId}
                elevation="default"
                hoverable
                className="flex flex-col justify-between relative overflow-hidden"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs uppercase font-bold text-stone-500 tracking-wider">
                      {item.category}
                    </span>
                    <span className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
                      <span className={`w-2 h-2 rounded-full ${statusDot}`} />
                      {statusLabel}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold text-stone-900">
                    {locale === 'ur' ? item.productNameUrdu : item.productName}
                  </h3>
                  <p className="text-stone-500 text-sm">
                    {locale === 'ur' ? item.productName : item.productNameUrdu}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-150 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-stone-400 font-semibold block uppercase">
                      {locale === 'ur' ? 'موجودہ اسٹاک' : 'Current Stock'}
                    </span>
                    <span
                      className={`text-3xl font-black ${
                        isOut ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-stone-900'
                      }`}
                    >
                      {item.quantity}{' '}
                      <span className="text-base font-semibold text-stone-500">
                        {item.unit}
                      </span>
                    </span>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenEdit(item)}
                    className="text-xs font-bold"
                  >
                    ✏️ {locale === 'ur' ? 'درستگی' : 'Edit Qty'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Stock Correction Dialog */}
      {editingItem && (
        <Dialog
          isOpen={!!editingItem}
          onClose={() => setEditingItem(null)}
          title={locale === 'ur' ? 'اسٹاک کی مقدار میں درستگی' : 'Correct Inventory Stock'}
          maxWidth="sm"
        >
          <div className="space-y-5">
            <p className="text-sm text-stone-600">
              {locale === 'ur' ? 'پروڈکٹ:' : 'Product:'}{' '}
              <b>{locale === 'ur' ? editingItem.productNameUrdu : editingItem.productName}</b>
            </p>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                {locale === 'ur' ? `نئی مقدار (${editingItem.unit})` : `New Quantity (${editingItem.unit})`}
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={editQty}
                onChange={(e) => setEditQty(e.target.value)}
                className="h-12 w-full px-4 text-xl font-bold text-stone-900 bg-white border-2 border-stone-300 rounded-xl outline-none focus:border-orange-500"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={() => setEditingItem(null)}>
                {locale === 'ur' ? 'منسوخ' : 'Cancel'}
              </Button>
              <Button variant="primary" onClick={handleSaveCorrection} isLoading={savingEdit}>
                {locale === 'ur' ? 'محفوظ کریں' : 'Save Correction'}
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
};
