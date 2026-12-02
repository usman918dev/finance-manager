'use client';

import React, { useState } from 'react';
import { formatPKR } from '@/lib/utils/currency';
import { formatDateTime } from '@/lib/utils/date';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { useToast } from '@/components/ui/Toast';

const EXPORT_WIDTH = 1600;
const EXPORT_PADDING = 64;

const wrapCanvasText = (
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
) => {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }

  if (line) lines.push(line);
  return lines.length > 0 ? lines : [''];
};

export interface DispatchItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  wholesalePrice: number;
  lineTotal: number;
}

export interface DispatchRecord {
  _id: string;
  dispatchNumber: string;
  items: DispatchItem[];
  totalValue: number;
  status: 'pending' | 'confirmed' | 'returned';
  dispatchedAt: string | Date;
  notes?: string;
}

export const DispatchHistoryList: React.FC<{
  dispatches: DispatchRecord[];
  locale?: 'en' | 'ur';
  reorderBaseHref?: string;
}> = ({ dispatches, locale = 'en', reorderBaseHref }) => {
  const [selectedDispatch, setSelectedDispatch] = useState<DispatchRecord | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);
  const toast = useToast();

  const exportAsJpeg = async (
    exportDispatches: DispatchRecord[] = dispatches,
    exportId = 'all'
  ) => {
    setExportingId(exportId);
    try {
      await document.fonts.ready;

      const measureCanvas = document.createElement('canvas');
      const measureContext = measureCanvas.getContext('2d');
      if (!measureContext) throw new Error('Image export is not supported by this browser');

      const measureContentWidth = EXPORT_WIDTH - EXPORT_PADDING * 2;
      const nameWidth = measureContentWidth * 0.4 - 32;
      const noteWidth = measureContentWidth - 64;
      const nameFont = locale === 'ur'
        ? '20px "Noto Nastaliq Urdu", serif'
        : '20px Inter, Arial, sans-serif';
      const bodyFont = locale === 'ur'
        ? '18px "Noto Nastaliq Urdu", serif'
        : '18px Inter, Arial, sans-serif';

      measureContext.font = nameFont;
      const layouts = exportDispatches.map((dispatch) => ({
        dispatch,
        rows: dispatch.items.map((item) => ({
          item,
          nameLines: wrapCanvasText(measureContext, item.productName, nameWidth),
        })),
        noteLines: (() => {
          measureContext.font = bodyFont;
          return dispatch.notes
            ? wrapCanvasText(measureContext, dispatch.notes, noteWidth)
            : [];
        })(),
      }));

      const dispatchHeights = layouts.map(({ rows, noteLines }) =>
        24 +
        62 +
        46 +
        rows.reduce((height, row) => height + Math.max(54, row.nameLines.length * 28 + 20), 0) +
        (noteLines.length > 0 ? noteLines.length * 27 + 42 : 0) +
        24
      );
      const desiredHeight = 250 + dispatchHeights.reduce((sum, height) => sum + height, 0);
      const scale = Math.min(
        1,
        30000 / desiredHeight,
        Math.sqrt(40000000 / (EXPORT_WIDTH * desiredHeight))
      );
      const width = Math.floor(EXPORT_WIDTH * scale);
      const height = Math.floor(desiredHeight * scale);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image export is not supported by this browser');
      context.scale(scale, scale);
      context.direction = locale === 'ur' ? 'rtl' : 'ltr';

      const contentLeft = EXPORT_PADDING;
      const contentRight = EXPORT_WIDTH - EXPORT_PADDING;
      const contentWidth = contentRight - contentLeft;
      context.fillStyle = '#f8fafc';
      context.fillRect(0, 0, EXPORT_WIDTH, desiredHeight);

      context.fillStyle = '#1c1917';
      context.font = locale === 'ur'
        ? 'bold 34px "Noto Nastaliq Urdu", serif'
        : 'bold 34px Inter, Arial, sans-serif';
      context.textAlign = locale === 'ur' ? 'right' : 'left';
      const title = exportDispatches.length === 1
        ? `${locale === 'ur' ? 'روانگی' : 'Dispatch'} #${exportDispatches[0].dispatchNumber}`
        : locale === 'ur' ? 'روانگیوں کی فہرست' : 'Dispatch History';
      context.fillText(title, contentRight, 74);
      context.textAlign = 'left';
      context.font = '18px Inter, Arial, sans-serif';
      context.fillStyle = '#78716c';
      context.fillText(
        `${exportDispatches.length} ${locale === 'ur' ? 'روانگیاں' : 'dispatches'} • ${new Intl.DateTimeFormat(
          locale === 'ur' ? 'ur-PK' : 'en-PK',
          { dateStyle: 'medium', timeStyle: 'short' }
        ).format(new Date())}`,
        contentLeft,
        112
      );

      const total = exportDispatches.reduce((sum, dispatch) => sum + dispatch.totalValue, 0);
      context.fillStyle = '#fff7ed';
      context.fillRect(contentLeft, 142, contentWidth, 76);
      context.fillStyle = '#9a3412';
      context.font = 'bold 22px Inter, Arial, sans-serif';
      context.textAlign = 'left';
      context.fillText(locale === 'ur' ? 'کل روانگی' : 'Total dispatched', contentLeft + 22, 188);
      context.textAlign = 'right';
      context.fillText(
        `₨ ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 2 }).format(total)}`,
        contentRight - 22,
        188
      );
      context.textAlign = 'left';

      let y = 242;
      const columnWidths = [
        contentWidth * 0.08,
        contentWidth * 0.4,
        contentWidth * 0.17,
        contentWidth * 0.17,
        contentWidth * 0.18,
      ];
      const columns = [
        contentLeft,
        contentLeft + columnWidths[0],
        contentLeft + columnWidths[0] + columnWidths[1],
        contentLeft + columnWidths[0] + columnWidths[1] + columnWidths[2],
        contentLeft + columnWidths[0] + columnWidths[1] + columnWidths[2] + columnWidths[3],
      ];
      const currency = (amount: number) =>
        `₨ ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 2 }).format(amount)}`;

      for (const { dispatch, rows, noteLines } of layouts) {
        const blockHeight =
          62 +
          46 +
          rows.reduce((rowHeight, row) => rowHeight + Math.max(54, row.nameLines.length * 28 + 20), 0) +
          (noteLines.length > 0 ? noteLines.length * 27 + 42 : 0) +
          24;
        context.fillStyle = '#ffffff';
        context.strokeStyle = '#e7e5e4';
        context.lineWidth = 2;
        context.beginPath();
        context.roundRect(contentLeft, y, contentWidth, blockHeight, 18);
        context.fill();
        context.stroke();

        context.fillStyle = '#1c1917';
        context.font = 'bold 22px Inter, Arial, sans-serif';
        context.textAlign = 'left';
        context.fillText(`#${dispatch.dispatchNumber}`, contentLeft + 24, y + 39);
        context.font = '16px Inter, Arial, sans-serif';
        context.fillStyle = '#78716c';
        context.fillText(
          `${formatDateTime(dispatch.dispatchedAt, locale)} • ${dispatch.status}`,
          contentLeft + 24,
          y + 62
        );
        context.font = 'bold 22px Inter, Arial, sans-serif';
        context.fillStyle = '#c2410c';
        context.textAlign = 'right';
        context.fillText(currency(dispatch.totalValue), contentRight - 24, y + 44);
        context.textAlign = 'left';

        let rowY = y + 78;
        context.fillStyle = '#f5f5f4';
        context.fillRect(contentLeft + 2, rowY, contentWidth - 4, 46);
        context.fillStyle = '#57534e';
        context.font = 'bold 16px Inter, Arial, sans-serif';
        context.textAlign = 'center';
        context.direction = 'ltr';
        context.fillText(locale === 'ur' ? 'نمبر' : 'Sr. No.', columns[0] + columnWidths[0] / 2, rowY + 29);
        context.textAlign = locale === 'ur' ? 'right' : 'left';
        context.direction = locale === 'ur' ? 'rtl' : 'ltr';
        context.fillText(locale === 'ur' ? 'پروڈکٹ' : 'Product', locale === 'ur' ? columns[1] + columnWidths[1] - 14 : columns[1] + 14, rowY + 29);
        context.direction = 'ltr';
        context.textAlign = 'right';
        context.fillText(locale === 'ur' ? 'مقدار' : 'Quantity', columns[2] + columnWidths[2] - 14, rowY + 29);
        context.fillText(locale === 'ur' ? 'ریٹ' : 'Rate', columns[3] + columnWidths[3] - 14, rowY + 29);
        context.fillText(locale === 'ur' ? 'کل' : 'Total', columns[4] + columnWidths[4] - 14, rowY + 29);
        rowY += 46;

        for (const [itemIndex, { item, nameLines }] of rows.entries()) {
          const rowHeight = Math.max(54, nameLines.length * 28 + 20);
          context.strokeStyle = '#e7e5e4';
          context.beginPath();
          context.moveTo(contentLeft + 12, rowY + rowHeight);
          context.lineTo(contentRight - 12, rowY + rowHeight);
          context.stroke();
          context.font = '18px Inter, Arial, sans-serif';
          context.fillStyle = '#57534e';
          context.textAlign = 'center';
          context.direction = 'ltr';
          context.fillText(String(itemIndex + 1), columns[0] + columnWidths[0] / 2, rowY + 32);
          context.font = nameFont;
          context.fillStyle = '#292524';
          context.textAlign = locale === 'ur' ? 'right' : 'left';
          context.direction = locale === 'ur' ? 'rtl' : 'ltr';
          nameLines.forEach((line, index) => {
            context.fillText(
              line,
              locale === 'ur' ? columns[1] + columnWidths[1] - 14 : columns[1] + 14,
              rowY + 30 + index * 28,
              columnWidths[1] - 28
            );
          });
          context.direction = 'ltr';
          context.textAlign = 'right';
          context.font = bodyFont;
          context.fillText(`${item.quantity} ${item.unit}`, columns[2] + columnWidths[2] - 14, rowY + 32);
          context.fillText(currency(item.wholesalePrice), columns[3] + columnWidths[3] - 14, rowY + 32);
          context.font = 'bold 18px Inter, Arial, sans-serif';
          context.fillText(currency(item.lineTotal), columns[4] + columnWidths[4] - 14, rowY + 32);
          rowY += rowHeight;
        }

        if (noteLines.length > 0) {
          rowY += 12;
          context.font = bodyFont;
          context.fillStyle = '#57534e';
          context.textAlign = locale === 'ur' ? 'right' : 'left';
          context.direction = locale === 'ur' ? 'rtl' : 'ltr';
          noteLines.forEach((line, index) => {
            context.fillText(line, locale === 'ur' ? contentRight - 20 : contentLeft + 20, rowY + index * 27, noteWidth);
          });
          context.direction = 'ltr';
        }

        y += blockHeight + 24;
      }

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.92)
      );
      if (!blob) throw new Error('Could not generate the JPEG image');

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const filePrefix = exportDispatches.length === 1
        ? `dispatch-${exportDispatches[0].dispatchNumber}`
        : 'dispatch-history';
      link.download = `${filePrefix}-${new Date().toISOString().slice(0, 10)}.jpg`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(locale === 'ur' ? 'روانگیوں کی تصویر ڈاؤن لوڈ ہو گئی' : 'Dispatch history JPEG downloaded');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to export dispatch history');
    } finally {
      setExportingId(null);
    }
  };

  if (!dispatches || dispatches.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-3xl border border-stone-200 text-stone-500">
        <span className="text-3xl">📦</span>
        <h4 className="text-lg font-bold text-stone-700 mt-2">
          {locale === 'ur' ? 'ابھی تک کوئی روانگی موصول نہیں ہوئی' : 'No dispatches received yet.'}
        </h4>
      </div>
    );
  }

  const numberedSelectedItems = selectedDispatch?.items.map((item, index) => ({
    item,
    serialNumber: index + 1,
  })) ?? [];
  const selectedItemsMidpoint = Math.ceil(numberedSelectedItems.length / 2);
  const selectedItemHalves = [
    numberedSelectedItems.slice(0, selectedItemsMidpoint),
    numberedSelectedItems.slice(selectedItemsMidpoint),
  ];

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          isLoading={exportingId === 'all'}
          disabled={exportingId !== null}
          onClick={() => exportAsJpeg()}
          leftIcon={<span>🖼️</span>}
        >
          {locale === 'ur' ? 'JPEG ڈاؤن لوڈ کریں' : 'Export all as JPEG'}
        </Button>
      </div>
      {dispatches.map((d) => {
        return (
          <div
            key={d._id}
            className="bg-white rounded-2xl border border-stone-200/90 overflow-hidden transition-all shadow-sm"
          >
            <div className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center text-xl shrink-0">
                  🚚
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-extrabold text-stone-900 text-base sm:text-lg break-words">
                      #{d.dispatchNumber}
                    </span>
                    <StatusBadge status={d.status} locale={locale} />
                  </div>
                  <span className="text-xs text-stone-500 block mt-0.5">
                    {formatDateTime(d.dispatchedAt, locale)} • {d.items.length}{' '}
                    {locale === 'ur' ? 'اشیاء' : 'items'}
                  </span>
                </div>
                <span className="hidden sm:block text-lg sm:text-xl font-black text-stone-900 shrink-0">
                  {formatPKR(d.totalValue, locale)}
                </span>
              </div>

              <div className="flex sm:hidden items-center justify-between border-t border-stone-100 pt-3">
                <span className="text-sm font-semibold text-stone-500">
                  {locale === 'ur' ? 'کل رقم' : 'Total'}
                </span>
                <span className="text-lg font-black text-stone-900">
                  {formatPKR(d.totalValue, locale)}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto px-2 sm:px-4"
                  isLoading={exportingId === d._id}
                  disabled={exportingId !== null && exportingId !== d._id}
                  onClick={() => exportAsJpeg([d], d._id)}
                >
                  🖼️ JPEG
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto px-2 sm:px-4"
                  onClick={() => setSelectedDispatch(d)}
                >
                  {locale === 'ur' ? 'تفصیل' : 'View'}
                </Button>
                {reorderBaseHref && (
                  <Link
                    href={`${reorderBaseHref}?reorder=${encodeURIComponent(d._id)}`}
                    className="inline-flex h-10 w-full sm:w-auto items-center justify-center rounded-xl bg-orange-500 px-2 sm:px-4 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
                  >
                    {locale === 'ur' ? 'دوبارہ آرڈر' : 'Reorder'}
                  </Link>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <Dialog
        isOpen={selectedDispatch !== null}
        onClose={() => setSelectedDispatch(null)}
        title={selectedDispatch ? `#${selectedDispatch.dispatchNumber}` : undefined}
        description={
          selectedDispatch
            ? formatDateTime(selectedDispatch.dispatchedAt, locale)
            : undefined
        }
        maxWidth="xl"
      >
        {selectedDispatch && (
          <div className="max-h-[70vh] overflow-y-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge status={selectedDispatch.status} locale={locale} />
              <span className="font-extrabold text-stone-900">
                {locale === 'ur' ? 'کل: ' : 'Total: '}
                {formatPKR(selectedDispatch.totalValue, locale)}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {selectedItemHalves.map((items, halfIndex) => (
                <div key={halfIndex} className="overflow-x-auto rounded-xl border border-stone-200">
                  <table className="w-full table-fixed text-xs sm:text-sm">
                    <thead className="bg-stone-100 text-stone-600">
                      <tr>
                        <th className="w-[9%] px-1 py-2 text-center font-bold">
                          {locale === 'ur' ? 'نمبر' : 'Sr. No.'}
                        </th>
                        <th className="w-[35%] px-2 py-2 text-left rtl:text-right font-bold">
                          {locale === 'ur' ? 'پروڈکٹ' : 'Product'}
                        </th>
                        <th className="w-[19%] px-1 py-2 text-right rtl:text-left font-bold">
                          {locale === 'ur' ? 'مقدار' : 'Qty'}
                        </th>
                        <th className="w-[18%] px-1 py-2 text-right rtl:text-left font-bold">
                          {locale === 'ur' ? 'ریٹ' : 'Rate'}
                        </th>
                        <th className="w-[19%] px-2 py-2 text-right rtl:text-left font-bold">
                          {locale === 'ur' ? 'کل' : 'Total'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {items.map(({ item, serialNumber }) => (
                        <tr key={`${item.productId}-${serialNumber}`}>
                          <td className="px-1 py-2 text-center font-medium text-stone-500">
                            {serialNumber}
                          </td>
                          <td className="px-2 py-2 font-semibold text-stone-800 break-words">
                            {item.productName}
                          </td>
                          <td className="px-1 py-2 text-right rtl:text-left whitespace-nowrap">
                            {item.quantity} {item.unit}
                          </td>
                          <td className="px-1 py-2 text-right rtl:text-left whitespace-nowrap">
                            {formatPKR(item.wholesalePrice, locale)}
                          </td>
                          <td className="px-2 py-2 text-right rtl:text-left font-bold whitespace-nowrap">
                            {formatPKR(item.lineTotal, locale)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>

            {selectedDispatch.notes && (
              <p className="text-sm text-stone-600 bg-stone-50 p-3 rounded-xl border border-stone-200">
                {locale === 'ur' ? 'نوٹ: ' : 'Note: '}
                {selectedDispatch.notes}
              </p>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
};
