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

/** Offered for what was really paid. Bill Splitter converts them at the day's rate. */
export const CURRENCIES = [
  'VND', 'CNY', 'USD', 'EUR', 'THB', 'JPY', 'KRW', 'SGD', 'MYR', 'HKD', 'TWD', 'IDR', 'GBP', 'AUD',
];

const decimalsOf = (currency: string) =>
  new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
    .maximumFractionDigits ?? 0;

export const formatMoney = (amount: number, currency: string) =>
  currency === 'VND'
    ? formatVnd(amount)
    : `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: decimalsOf(currency) }).format(amount)} ${currency}`;

/** Like parseVnd, but 12.5 and 12,50 are twelve and a half in currencies that have cents. */
export function parseMoney(text: string, currency: string): number | null {
  const decimal = /^([\d.,]*\d)[.,](\d{1,2})$/.exec(text.trim());
  if (!decimal || decimalsOf(currency) === 0) return parseVnd(text);
  return Number(`${decimal[1].replace(/[.,]/g, '')}.${decimal[2]}`);
}
