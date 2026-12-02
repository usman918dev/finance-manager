'use client';

import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProductManagementModal, ProductItem } from '@/components/admin/ProductManagementModal';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import { formatPKR } from '@/lib/utils/currency';
import { useParams } from 'next/navigation';

export default function AdminProductsPage() {
  const params = useParams();
  const locale = (params?.locale as 'en' | 'ur') || 'en';
  const toast = useToast();

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);

  // Deactivate confirm dialog
  const [deactivatingProduct, setDeactivatingProduct] = useState<ProductItem | null>(null);

  const fetchProducts = () => {
    setLoading(true);
    fetch('/api/products?all=true')
      .then((res) => res.json())
      .then((data) => {
        if (data.products) setProducts(data.products);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenAdd = () => {
    setSelectedProduct(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (prod: ProductItem) => {
    setSelectedProduct(prod);
    setModalOpen(true);
  };

  const handleToggleActive = async () => {
    if (!deactivatingProduct?._id) return;
    try {
      const res = await fetch(`/api/products/${deactivatingProduct._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...deactivatingProduct,
          isActive: !deactivatingProduct.isActive,
        }),
      });

      if (!res.ok) throw new Error('Failed to update status');

      toast.success(
        deactivatingProduct.isActive
          ? locale === 'ur' ? 'پروڈکٹ غیر فعال کر دی گئی' : 'Product deactivated'
          : locale === 'ur' ? 'پروڈکٹ فعال کر دی گئی' : 'Product activated'
      );
      setDeactivatingProduct(null);
      fetchProducts();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Catalog & Price Management"
        titleUrdu="بیکری مصنوعات اور قیمتوں کا انتظام"
        description="Configure wholesale prices for route salesmen, and retail counter reference rates"
        descriptionUrdu="سیلز مینز کے ہول سیل ریٹس اور دکان کے کاؤنٹر ریٹس مقرر کریں"
        locale={locale}
        action={
          <Button variant="primary" size="md" onClick={handleOpenAdd} leftIcon={<span>➕</span>}>
            {locale === 'ur' ? 'نئی پروڈکٹ شامل کریں' : 'Add New Product'}
          </Button>
        }
      />

      {/* Products Table */}
      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
        <table className="w-full text-left rtl:text-right border-collapse text-sm">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-bold uppercase text-xs">
            <tr>
              <th className="py-4 px-5">Product Name</th>
              <th className="py-4 px-4">Urdu Name</th>
              <th className="py-4 px-4">Category</th>
              <th className="py-4 px-4">Unit</th>
              <th className="py-4 px-4">Wholesale Rate</th>
              <th className="py-4 px-4">Retail Rate</th>
              <th className="py-4 px-4">Status</th>
              <th className="py-4 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-150">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-stone-400">Loading products...</td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-stone-500">No products configured yet.</td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p._id} className="hover:bg-stone-50/80 transition-colors h-14">
                  <td className="py-3 px-5 font-bold text-stone-900">{p.name}</td>
                  <td className="py-3 px-4 font-bold text-stone-900">{p.nameUrdu}</td>
                  <td className="py-3 px-4 capitalize font-semibold text-stone-600">{p.category}</td>
                  <td className="py-3 px-4 font-semibold text-stone-700">{p.unit}</td>
                  <td className="py-3 px-4 font-black text-orange-600">{formatPKR(p.wholesalePrice, locale)}</td>
                  <td className="py-3 px-4 font-black text-stone-900">{formatPKR(p.retailPrice, locale)}</td>
                  <td className="py-3 px-4">
                    <Badge variant={p.isActive ? 'success' : 'neutral'} size="sm">
                      {p.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleOpenEdit(p)} className="text-xs h-9 px-3">
                        ✏️ {locale === 'ur' ? 'ترمیم' : 'Edit'}
                      </Button>
                      <Button
                        variant={p.isActive ? 'danger' : 'outline'}
                        size="sm"
                        onClick={() => setDeactivatingProduct(p)}
                        className="text-xs h-9 px-3"
                      >
                        {p.isActive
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

      {/* Add / Edit Modal */}
      <ProductManagementModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        product={selectedProduct}
        onSuccess={fetchProducts}
        locale={locale}
      />

      {/* Deactivate Confirm Dialog */}
      {deactivatingProduct && (
        <ConfirmDialog
          isOpen={!!deactivatingProduct}
          onClose={() => setDeactivatingProduct(null)}
          onConfirm={handleToggleActive}
          title={deactivatingProduct.isActive ? 'Deactivate Product' : 'Activate Product'}
          message={`Are you sure you want to ${
            deactivatingProduct.isActive ? 'deactivate' : 'activate'
          } "${deactivatingProduct.name}"? Historical dispatches will remain preserved.`}
          confirmLabel={deactivatingProduct.isActive ? 'Deactivate' : 'Activate'}
          variant={deactivatingProduct.isActive ? 'danger' : 'primary'}
        />
      )}
    </div>
  );
}
