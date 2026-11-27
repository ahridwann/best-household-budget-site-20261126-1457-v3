// Rupiah Ledger — format.js
// Rupiah formatting helpers. Amounts are shown with thousand separators ("Rp 3.007.160")
// and stay editable: the planner inputs display formatted text while storing plain numbers.

export function formatRupiah(amount) {
  const value = Math.round(Number(amount) || 0);
  return 'Rp ' + value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatNumber(amount) {
  const value = Math.round(Number(amount) || 0);
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatShort(amount) {
  const value = Number(amount) || 0;
  if (value >= 1000000) return 'Rp ' + trimZeros((value / 1000000).toFixed(2)) + ' jt';
  if (value >= 1000) return 'Rp ' + trimZeros((value / 1000).toFixed(1)) + ' rb';
  return formatRupiah(value);
}

export function formatPercent(part, whole) {
  if (!whole) return '0,0%';
  return ((part / whole) * 100).toFixed(1).replace('.', ',') + '%';
}

export function parseAmount(text) {
  const digits = String(text ?? '').replace(/[^\d]/g, '');
  if (!digits) return 0;
  return Number(digits);
}

export function formatInputValue(amount) {
  return formatNumber(amount);
}

function trimZeros(text) {
  return text.replace(/\.?0+$/, '');
}
