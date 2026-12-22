import { state } from './state.js';

export const $ = id => document.getElementById(id);

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export const round2 = n => Math.round(n * 100) / 100;
export const sumOf = list => round2(list.reduce((a, i) => a + i.amount, 0));
export const initial = name => (name || '?').trim().charAt(0).toUpperCase();

export function money(n) {
  const cur = state.user?.currency || 'INR';
  const locale = cur === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency', currency: cur, minimumFractionDigits: 0, maximumFractionDigits: 2
  }).format(n);
}

export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const fmtDate = iso =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.hidden = true), 2600);
}

export function showError(id, msg) {
  const node = $(id);
  node.textContent = msg;
  node.hidden = !msg;
}
