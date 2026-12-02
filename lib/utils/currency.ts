/**
 * Formats a number as Pakistani Rupee currency
 * e.g. 12500 -> "₨ 12,500" or "PKR 12,500"
 */
export function formatPKR(amount: number, locale: 'en' | 'ur' = 'en'): string {
  const safeAmount = Math.round(Number(amount) || 0);
  const formatted = new Intl.NumberFormat('en-PK').format(safeAmount);
  return locale === 'ur' ? `${formatted} روپے` : `₨ ${formatted}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-PK').format(Number(value) || 0);
}
