'use client';

import React, { useState, useEffect } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';

export interface ProductItem {
  _id?: string;
  name: string;
  nameUrdu: string;
  unit: 'kg' | 'piece' | 'dozen' | 'tray';
  wholesalePrice: number;
  retailPrice: number;
  category: 'sweets' | 'bread' | 'savory' | 'other';
  isActive?: boolean;
}

export const ProductManagementModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  product?: ProductItem | null;
  onSuccess: () => void;
  locale?: 'en' | 'ur';
}> = ({ isOpen, onClose, product, onSuccess, locale = 'en' }) => {
  const toast = useToast();
  const isEditing = !!product?._id;

  const [name, setName] = useState('');
  const [nameUrdu, setNameUrdu] = useState('');
  const [unit, setUnit] = useState<'kg' | 'piece' | 'dozen' | 'tray'>('kg');
  const [wholesalePrice, setWholesalePrice] = useState('');
  const [retailPrice, setRetailPrice] = useState('');
  const [category, setCategory] = useState<'sweets' | 'bread' | 'savory' | 'other'>('sweets');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (product) {
      setName(product.name || '');
      setNameUrdu(product.nameUrdu || '');
      setUnit(product.unit || 'kg');
      setWholesalePrice(String(product.wholesalePrice || ''));
      setRetailPrice(String(product.retailPrice || ''));
      setCategory(product.category || 'sweets');
    } else {
      setName('');
      setNameUrdu('');
      setUnit('kg');
      setWholesalePrice('');
      setRetailPrice('');
      setCategory('sweets');
    }
  }, [product, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        nameUrdu: nameUrdu.trim(),
        unit,
        wholesalePrice: Number(wholesalePrice),
        retailPrice: Number(retailPrice),
        category,
      };

      const url = isEditing ? `/api/products/${product?._id}` : '/api/products';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save product');

      toast.success(
        locale === 'ur'
          ? 'پروڈکٹ کامیابی سے محفوظ ہو گئی'
          : `Product ${isEditing ? 'updated' : 'created'} successfully`
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Error saving product');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Product' : 'Add New Bakery Product'}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={locale === 'ur' ? 'پروڈکٹ کا نام (انگریزی)' : 'Product Name (English)'}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <Input
          label={locale === 'ur' ? 'پروڈکٹ کا نام (اردو)' : 'Product Name (Urdu)'}
          value={nameUrdu}
          onChange={(e) => setNameUrdu(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              {locale === 'ur' ? 'کیٹیگری' : 'Category'}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="h-12 w-full px-3 text-base bg-white border border-stone-200 rounded-xl outline-none"
            >
              <option value="sweets">Sweets (مٹھائی)</option>
              <option value="bread">Bread & Bakery (ڈبل روٹی)</option>
              <option value="savory">Savory (نمکین اشیاء)</option>
              <option value="other">Other (دیگر)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              {locale === 'ur' ? 'پیمائش کی اکائی' : 'Unit'}
            </label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as any)}
              className="h-12 w-full px-3 text-base bg-white border border-stone-200 rounded-xl outline-none"
            >
              <option value="kg">Kilogram (kg)</option>
              <option value="piece">Piece (عدد)</option>
              <option value="dozen">Dozen (درجن)</option>
              <option value="tray">Tray (ٹرے)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label={locale === 'ur' ? 'ہول سیل قیمت (سیلز مین ریٹ)' : 'Wholesale Price (Salesman Rate)'}
            type="number"
            step="any"
            value={wholesalePrice}
            onChange={(e) => setWholesalePrice(e.target.value)}
            required
            prefixElement={<span>₨</span>}
          />

          <Input
            label={locale === 'ur' ? 'ریٹیل قیمت (دکان کاؤنٹر ریٹ)' : 'Retail Price (Shop Rate)'}
            type="number"
            step="any"
            value={retailPrice}
            onChange={(e) => setRetailPrice(e.target.value)}
            required
            prefixElement={<span>₨</span>}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-stone-200">
          <Button variant="ghost" onClick={onClose} type="button">
            {locale === 'ur' ? 'منسوخ' : 'Cancel'}
          </Button>
          <Button variant="primary" type="submit" isLoading={submitting}>
            {locale === 'ur' ? 'محفوظ کریں' : 'Save Product'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
