export function toCents(value) {
  const str = String(value).trim();
  if (!/^\d+(\.\d{1,2})?$/.test(str))
    throw new Error('Enter a positive amount with at most two decimal places.');
  const n = Math.round(Number(str) * 100);
  if (!Number.isSafeInteger(n) || n <= 0 || n > 100000000000) throw new Error('Invalid amount.');
  return n;
}

export function formatMoney(cents, currency) {
  return new Intl.NumberFormat('en', { style: 'currency', currency }).format(cents / 100);
}
