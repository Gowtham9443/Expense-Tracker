import { $, el, money } from './utils.js';
import { CATEGORY_COLORS } from './state.js';
import { categoryIcon } from './icons.js';

const NS = 'http://www.w3.org/2000/svg';
const R = 77;
const C = 2 * Math.PI * R; // circumference
const GAP = 3; // visual gap between slices

function svgEl(tag, attrs) {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

const pctText = (value, total) => {
  const p = (value / total) * 100;
  return p < 1 ? '<1%' : Math.round(p) + '%';
};

/* ---------- donut (pie) chart: spending by category ---------- */
export function renderDonut(byCategory, total) {
  const donut = $('donut');
  const legend = $('legend');
  donut.replaceChildren();
  legend.replaceChildren();

  const svg = svgEl('svg', { viewBox: '0 0 200 200', role: 'img' });
  svg.appendChild(svgEl('circle', { class: 'd-track', cx: 100, cy: 100, r: R }));

  const center = el('div', 'donut-center');
  const label = el('span', 'dc-label', 'Total spent');
  const value = el('strong', 'dc-value', money(total));
  const sub = el('span', 'dc-sub', '');
  center.append(label, value, sub);
  donut.append(svg, center);

  if (!byCategory.length || total <= 0) {
    svg.setAttribute('aria-label', 'No spending yet');
    label.textContent = 'No spending yet';
    legend.appendChild(el('li', 'empty', 'Add an expense to see where your money goes.'));
    return;
  }

  svg.setAttribute(
    'aria-label',
    'Spending by category: ' + byCategory.map(c => `${c.category} ${pctText(c.total, total)}`).join(', ')
  );

  const slices = [];
  const rows = [];

  const reset = () => {
    label.textContent = 'Total spent';
    value.textContent = money(total);
    sub.textContent = '';
    donut.classList.remove('hovering');
    slices.forEach(s => s.classList.remove('active'));
    rows.forEach(r => r.classList.remove('active'));
  };

  const activate = i => {
    reset();
    const c = byCategory[i];
    donut.classList.add('hovering');
    slices[i].classList.add('active');
    rows[i].classList.add('active');
    label.textContent = c.category;
    value.textContent = money(c.total);
    sub.textContent = `${pctText(c.total, total)} of spending`;
  };

  let offset = 0;
  byCategory.forEach((c, i) => {
    const color = CATEGORY_COLORS[c.category] || '#7d8b90';
    const len = (c.total / total) * C;
    const dash = byCategory.length === 1 ? C : Math.max(len - GAP, 0.5);

    const slice = svgEl('circle', {
      class: 'd-slice', cx: 100, cy: 100, r: R, stroke: color, transform: 'rotate(-90 100 100)'
    });
    slice.style.strokeDasharray = `0 ${C}`;
    slice.style.strokeDashoffset = -offset;
    slice.addEventListener('mouseenter', () => activate(i));
    slice.addEventListener('mouseleave', reset);
    svg.appendChild(slice);
    slices.push(slice);

    // animate in on the next frames
    requestAnimationFrame(() =>
      requestAnimationFrame(() => (slice.style.strokeDasharray = `${dash} ${C - dash}`))
    );
    offset += len;

    const row = el('li');
    row.tabIndex = 0;
    row.append(
      categoryIcon(c.category, 14, true),
      el('span', 'leg-name', c.category),
      el('span', 'leg-pct', pctText(c.total, total)),
      el('span', 'leg-amt', money(c.total))
    );
    ['mouseenter', 'focus'].forEach(ev => row.addEventListener(ev, () => activate(i)));
    ['mouseleave', 'blur'].forEach(ev => row.addEventListener(ev, reset));
    legend.appendChild(row);
    rows.push(row);
  });
}

/* ---------- daily bars ---------- */
export function renderDaily(byDay, month) {
  const box = $('daily');
  box.replaceChildren();

  const [y, m] = month.split('-').map(Number);
  const days = new Date(y, m, 0).getDate();
  const byKey = Object.fromEntries(byDay.map(d => [d.date, d.total]));
  const max = Math.max(0, ...byDay.map(d => d.total));
  const total = byDay.reduce((a, d) => a + d.total, 0);
  const dayLabel = d => new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  const bars = el('div', 'bars');
  let maxDay = 0;
  for (let d = 1; d <= days; d++) {
    const amt = byKey[`${month}-${String(d).padStart(2, '0')}`] || 0;
    if (amt && amt === max && !maxDay) maxDay = d;
    const bar = el('div', 'dbar' + (amt ? ' has' : '') + (amt && amt === max ? ' max' : ''));
    bar.style.height = amt ? Math.max(6, (amt / max) * 100) + '%' : '3px';
    bar.dataset.tip = `${dayLabel(d)}: ${money(amt)}`;
    bars.appendChild(bar);
  }

  const axis = el('div', 'axis');
  axis.append(el('span', '', '1'), el('span', '', String(Math.ceil(days / 2))), el('span', '', String(days)));
  box.append(bars, axis);

  $('daily-note').textContent = max
    ? `Average ${money(total / days)} per day. Highest on ${dayLabel(maxDay)} (${money(max)}).`
    : 'No spending recorded this month.';
}
