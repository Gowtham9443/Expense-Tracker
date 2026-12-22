import { el } from './utils.js';
import { CATEGORY_COLORS } from './state.js';

// Inner SVG markup for each category icon (24x24, stroke based). Static strings only.
const PATHS = {
  Food: '<path d="M5 3v6a2 2 0 0 0 4 0V3M7 3v18"/><path d="M17 21V3c-2.2 1.2-3.5 3.8-3.5 7 0 1.7.8 3 3.5 3"/>',
  Groceries: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 4h3l2.4 11h10.2l2-8H6.3"/>',
  Transport: '<rect x="4" y="3.5" width="16" height="13" rx="3"/><path d="M4 11h16M8 20l1-3.5M16 20l-1-3.5"/><circle cx="8.5" cy="14" r=".6"/><circle cx="15.5" cy="14" r=".6"/>',
  Fuel: '<rect x="4" y="3" width="9" height="18" rx="1.5"/><path d="M4 10h9M13 8h3a2 2 0 0 1 2 2v7a1.5 1.5 0 0 0 3 0v-8l-3-3"/>',
  Rent: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-6h4v6"/>',
  Bills: '<path d="M6 3h12v18l-2.2-1.5L13.6 21 12 19.5 10.4 21l-2.2-1.5L6 21z"/><path d="M9 8h6M9 12h6"/>',
  Recharge: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>',
  Shopping: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  Health: '<path d="M12 20.5s-8-4.8-8-10.2A4.3 4.3 0 0 1 12 7.7a4.3 4.3 0 0 1 8 2.6c0 5.4-8 10.2-8 10.2z"/><path d="M12 10v5M9.5 12.5h5"/>',
  Movies: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18M16 3v18M4 8h4M4 12h4M4 16h4M16 8h4M16 12h4M16 16h4"/>',
  Entertainment: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  Travel: '<rect x="3.5" y="7" width="17" height="13" rx="2"/><path d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2M3.5 13h17"/>',
  Education: '<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13C17 4 14 4.5 12 6z"/><path d="M12 6v13"/>',
  Gifts: '<rect x="3.5" y="9" width="17" height="4" rx="1"/><path d="M5 13v7h14v-7M12 9v11"/><path d="M12 9C11 5.5 7 5 7 7.3 7 9 12 9 12 9zM12 9c1-3.5 5-4 5-1.7C17 9 12 9 12 9z"/>',
  Other: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.2"/>'
};

export function iconSvg(name, size = 20) {
  const inner = PATHS[name] || PATHS.Other;
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

// Rounded tinted square with the category icon.
export function categoryIcon(name, size = 20, small = false) {
  const box = el('span', 'cat-icon' + (small ? ' sm' : ''));
  box.style.setProperty('--c', CATEGORY_COLORS[name] || 'var(--muted)');
  box.innerHTML = iconSvg(name, size);
  return box;
}

// Badge for income (plus) and savings (up arrow) rows.
export function typeBadge(kind) {
  const box = el('span', 'cat-icon');
  box.style.setProperty('--c', kind === 'up' ? 'var(--save)' : 'var(--accent)');
  box.appendChild(el('span', 'trend ' + kind));
  return box;
}
