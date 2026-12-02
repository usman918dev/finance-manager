'use client';

import React, { useState, useEffect } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';

export interface UserItem {
  _id?: string;
  name: string;
  nameUrdu: string;
  username: string;
  role: 'admin' | 'munshi' | 'salesman';
  salesmanType?: 'field' | 'shop' | null;
  phone?: string;
  isActive?: boolean;
}

export const UserManagementModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  user?: UserItem | null;
  onSuccess: () => void;
  locale?: 'en' | 'ur';
}> = ({ isOpen, onClose, user, onSuccess, locale = 'en' }) => {
  const toast = useToast();
  const isEditing = !!user?._id;

  const [name, setName] = useState('');
  const [nameUrdu, setNameUrdu] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'munshi' | 'salesman'>('salesman');
  const [salesmanType, setSalesmanType] = useState<'field' | 'shop'>('field');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setNameUrdu(user.nameUrdu || '');
      setUsername(user.username || '');
      setPassword('');
      setRole(user.role || 'salesman');
      setSalesmanType(user.salesmanType === 'shop' ? 'shop' : 'field');
      setPhone(user.phone || '');
    } else {
      setName('');
      setNameUrdu('');
      setUsername('');
      setPassword('');
      setRole('salesman');
      setSalesmanType('field');
      setPhone('');
    }
  }, [user, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload: Record<string, any> = {
        name: name.trim(),
        nameUrdu: nameUrdu.trim(),
        role,
        salesmanType: role === 'salesman' ? salesmanType : null,
        phone: phone.trim(),
      };

      if (!isEditing) {
        payload.username = username.toLowerCase().trim();
        payload.password = password;
      } else if (password.trim()) {
        payload.newPassword = password.trim();
      }

      const url = isEditing ? `/api/users/${user?._id}` : '/api/users';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save user');

      toast.success(
        locale === 'ur'
          ? 'صارف کامیابی سے محفوظ ہو گیا'
          : `User ${isEditing ? 'updated' : 'created'} successfully`
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Error saving user');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit User Details' : 'Add New System User'}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={locale === 'ur' ? 'مکمل نام (انگریزی)' : 'Full Name (English)'}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <Input
          label={locale === 'ur' ? 'مکمل نام (اردو)' : 'Full Name (Urdu)'}
          value={nameUrdu}
          onChange={(e) => setNameUrdu(e.target.value)}
          required
        />

        {!isEditing && (
          <Input
            label={locale === 'ur' ? 'صارف نام (لاگ ان ID)' : 'Username (Unique Login ID)'}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        )}

        <Input
          label={
            isEditing
              ? locale === 'ur'
                ? 'نیا پاس ورڈ (خالی چھوڑیں اگر تبدیل نہیں کرنا)'
                : 'New Password (leave empty to keep current)'
              : locale === 'ur'
              ? 'پاس ورڈ'
              : 'Password'
          }
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required={!isEditing}
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              {locale === 'ur' ? 'کردار (Role)' : 'Role'}
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="h-12 w-full px-3 text-base bg-white border border-stone-200 rounded-xl outline-none"
            >
              <option value="salesman">Salesman (سیلز مین / دکان)</option>
              <option value="munshi">Munshi (منشی / گودام)</option>
              <option value="admin">Admin (مالک / ایڈمن)</option>
            </select>
          </div>

          {role === 'salesman' && (
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                {locale === 'ur' ? 'سیلز مین کی قسم' : 'Salesman Type'}
              </label>
              <select
                value={salesmanType}
                onChange={(e) => setSalesmanType(e.target.value as any)}
                className="h-12 w-full px-3 text-base bg-white border border-stone-200 rounded-xl outline-none"
              >
                <option value="field">🚚 Field Salesman (روٹ)</option>
                <option value="shop">🏪 Shop Account (ریٹیل دکان)</option>
              </select>
            </div>
          )}
        </div>

        <Input
          label={locale === 'ur' ? 'فون نمبر' : 'Phone Number'}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="0300-1234567"
        />

        <div className="flex justify-end gap-3 pt-4 border-t border-stone-200">
          <Button variant="ghost" onClick={onClose} type="button">
            {locale === 'ur' ? 'منسوخ' : 'Cancel'}
          </Button>
          <Button variant="primary" type="submit" isLoading={submitting}>
            {locale === 'ur' ? 'محفوظ کریں' : 'Save User'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
