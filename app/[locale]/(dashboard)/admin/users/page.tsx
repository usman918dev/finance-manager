'use client';

import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { UserManagementModal, UserItem } from '@/components/admin/UserManagementModal';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import { useParams } from 'next/navigation';

export default function AdminUsersPage() {
  const params = useParams();
  const locale = (params?.locale as 'en' | 'ur') || 'en';
  const toast = useToast();

  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);

  // Deactivate confirm state
  const [deactivatingUser, setDeactivatingUser] = useState<UserItem | null>(null);

  const fetchUsers = () => {
    setLoading(true);
    fetch('/api/users?active=false')
      .then((res) => res.json())
      .then((data) => {
        if (data.users) setUsers(data.users);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenAdd = () => {
    setSelectedUser(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (u: UserItem) => {
    setSelectedUser(u);
    setModalOpen(true);
  };

  const handleToggleActive = async () => {
    if (!deactivatingUser?._id) return;
    try {
      const res = await fetch(`/api/users/${deactivatingUser._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isActive: !deactivatingUser.isActive,
        }),
      });

      if (!res.ok) throw new Error('Failed to update user status');

      toast.success(
        deactivatingUser.isActive
          ? locale === 'ur' ? 'صارف کو غیر فعال کر دیا گیا' : 'User deactivated'
          : locale === 'ur' ? 'صارف کو فعال کر دیا گیا' : 'User activated'
      );
      setDeactivatingUser(null);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User & Account Management"
        titleUrdu="سسٹم صارفین اور اکاؤنٹس کا انتظام"
        description="Provision logins for Munshis, Route Salesmen, and the Ground Floor Retail Shop"
        descriptionUrdu="منشی، روٹ سیلز مینز اور گراؤنڈ فلور ریٹیل دکان کے اکاؤنٹس بنائیں اور ان کا انتظام کریں"
        locale={locale}
        action={
          <Button variant="primary" size="md" onClick={handleOpenAdd} leftIcon={<span>👤➕</span>}>
            {locale === 'ur' ? 'نیا صارف بنائیں' : 'Add New User'}
          </Button>
        }
      />

      {/* Users Table */}
      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
        <table className="w-full text-left rtl:text-right border-collapse text-sm">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-bold uppercase text-xs">
            <tr>
              <th className="py-4 px-5">Name</th>
              <th className="py-4 px-4">Urdu Name</th>
              <th className="py-4 px-4">Username</th>
              <th className="py-4 px-4">Role</th>
              <th className="py-4 px-4">Type</th>
              <th className="py-4 px-4">Phone</th>
              <th className="py-4 px-4">Status</th>
              <th className="py-4 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-150">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-stone-400">Loading user accounts...</td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-stone-500">No users found.</td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id} className="hover:bg-stone-50/80 transition-colors h-14">
                  <td className="py-3 px-5 font-bold text-stone-900">{u.name}</td>
                  <td className="py-3 px-4 font-bold text-stone-900">{u.nameUrdu}</td>
                  <td className="py-3 px-4 font-mono text-stone-600">@{u.username}</td>
                  <td className="py-3 px-4 capitalize font-semibold">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        u.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : u.role === 'munshi'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-orange-100 text-orange-700'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-medium text-stone-600">
                    {u.salesmanType === 'shop'
                      ? '🏪 Shop Floor'
                      : u.salesmanType === 'field'
                      ? '🚚 Route Salesman'
                      : '—'}
                  </td>
                  <td className="py-3 px-4 text-stone-600">{u.phone || '—'}</td>
                  <td className="py-3 px-4">
                    <Badge variant={u.isActive ? 'success' : 'neutral'} size="sm">
                      {u.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleOpenEdit(u)} className="text-xs h-9 px-3">
                        ✏️ {locale === 'ur' ? 'ترمیم' : 'Edit'}
                      </Button>
                      <Button
                        variant={u.isActive ? 'danger' : 'outline'}
                        size="sm"
                        onClick={() => setDeactivatingUser(u)}
                        className="text-xs h-9 px-3"
                      >
                        {u.isActive
                          ? locale === 'ur' ? 'غیر فعال' : 'Deactivate'
                          : locale === 'ur' ? 'فعال کریں' : 'Activate'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit User Modal */}
      <UserManagementModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        user={selectedUser}
        onSuccess={fetchUsers}
        locale={locale}
      />

      {/* Deactivate Confirm Dialog */}
      {deactivatingUser && (
        <ConfirmDialog
          isOpen={!!deactivatingUser}
          onClose={() => setDeactivatingUser(null)}
          onConfirm={handleToggleActive}
          title={deactivatingUser.isActive ? 'Deactivate User Account' : 'Activate User Account'}
          message={`Are you sure you want to ${
            deactivatingUser.isActive ? 'deactivate' : 'activate'
          } "${deactivatingUser.name}"? Their ledger history and transactions will be fully preserved.`}
          confirmLabel={deactivatingUser.isActive ? 'Deactivate' : 'Activate'}
          variant={deactivatingUser.isActive ? 'danger' : 'primary'}
        />
      )}
    </div>
  );
}
