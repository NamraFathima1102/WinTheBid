export function parseDate(value) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T00:00:00`);
  }
  return new Date(value);
}

export function formatMoney(value) {
  const amount = Number(value) || 0;
  const hasCents = Math.round(amount * 100) % 100 !== 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPoints(value) {
  return new Intl.NumberFormat('en-US').format(Number(value) || 0);
}

export function formatSignedPoints(value) {
  const amount = Number(value) || 0;
  const abs = formatPoints(Math.abs(amount));
  return amount < 0 ? `−${abs}` : `+${abs}`;
}

export function formatDateTime(value) {
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatMonthYear(value) {
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date);
}

export function formatRelative(value, now = Date.now()) {
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return '—';
  const minutes = Math.round((now - date.getTime()) / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  if (days < 14) return `${days} days ago`;
  return formatDateTime(value);
}

export function toLocalInput(value) {
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromLocalInput(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function withRunningBalance(entries) {
  const ordered = [...entries].sort((a, b) => parseDate(a.time) - parseDate(b.time));
  let balance = 0;
  return ordered
    .map((entry) => {
      balance += Number(entry.amount) || 0;
      return { ...entry, balance };
    })
    .reverse();
}
