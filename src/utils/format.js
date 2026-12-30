export function formatCurrency(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDate(dateStr, options = {}) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  }).format(d);
}

export function daysUntil(dateStr) {
  if (!dateStr) return Infinity;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - now) / (1000 * 60 * 60 * 24));
}

export function expiryTone(dateStr) {
  const days = daysUntil(dateStr);
  if (days < 0) return { label: 'Expired', tone: 'danger', days };
  if (days <= 60) return { label: `${days}d left`, tone: 'danger', days };
  if (days <= 150) return { label: `${Math.round(days / 30)} mo`, tone: 'warning', days };
  return { label: 'Healthy', tone: 'success', days };
}

export function stockStatus(quantity, reorderLevel = 20) {
  if (quantity <= 0) return { label: 'Out of stock', tone: 'danger' };
  if (quantity <= reorderLevel) return { label: 'Low stock', tone: 'warning' };
  return { label: 'In stock', tone: 'success' };
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateId(prefix = 'ID') {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const ts = Date.now().toString().slice(-4);
  return `${prefix}-${ts}${rand}`;
}
