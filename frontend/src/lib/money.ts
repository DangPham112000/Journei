const vnd = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });

export const formatVnd = (amount: number) => `${vnd.format(amount)} ₫`;

/** Reads an amount as people write it: 220000, 220.000, 300k, 1.2tr. Null when it is not one. */
export function parseVnd(text: string): number | null {
  const match = /^([\d.,]+)\s*(k|tr|m)?$/i.exec(text.replace(/[₫đ\s]/gi, ''));
  if (!match) return null;
  const unit = match[2]?.toLowerCase();
  // With a unit the separator is a decimal point (1.2tr); without one it groups thousands.
  const digits = unit ? match[1].replace(',', '.') : match[1].replace(/[.,]/g, '');
  const value = Number(digits) * (unit === 'k' ? 1_000 : unit ? 1_000_000 : 1);
  return digits && Number.isFinite(value) ? Math.round(value) : null;
}
