import { $, el, fmtDate, money, showError, todayStr, toast } from './utils.js';
import { api } from './api.js';
import { CATEGORIES, CATEGORY_COLORS, PAYMENTS, state } from './state.js';
import { emit, on } from './events.js';
import { setMode } from './panel.js';
import { categoryIcon, iconSvg } from './icons.js';

CATEGORIES.forEach(c => $('category').add(new Option(c, c)));
PAYMENTS.forEach(p => $('payment').add(new Option(p, p)));

// Category picker: icon chips that drive the hidden <select id="category">.
const chips = {};
CATEGORIES.forEach(c => {
  const chip = el('button', 'cat-chip');
  chip.type = 'button';
  chip.setAttribute('role', 'radio');
  chip.style.setProperty('--c', CATEGORY_COLORS[c]);
  const icon = el('span', 'cat-icon');
  icon.innerHTML = iconSvg(c, 18);
  chip.append(icon, el('span', '', c));
  chip.onclick = () => setCategory(c);
  $('cat-grid').appendChild(chip);
  chips[c] = chip;
});

function setCategory(name) {
  $('category').value = name;
  Object.entries(chips).forEach(([c, chip]) => chip.setAttribute('aria-checked', c === name));
}

export function renderList() {
  const list = $('list');
  list.replaceChildren();
  const q = $('search').value.trim().toLowerCase();
  const items = q
    ? state.expenses.filter(e => [e.title, e.note, e.category, e.paymentMethod].join(' ').toLowerCase().includes(q))
    : state.expenses;

  if (!items.length) {
    list.appendChild(el('li', 'empty', q ? 'No expenses match your search.' : 'No expenses found. Add one using the form.'));
    return;
  }

  items.forEach(e => {
    const li = el('li', 'item');

    const info = el('div');
    info.append(
      el('div', 'item-title', e.title),
      el('div', 'item-meta', [fmtDate(e.date), e.category, e.paymentMethod, e.note].filter(Boolean).join(' | '))
    );

    const actions = el('div', 'item-actions');
    const edit = el('button', 'ghost', 'Edit');
    edit.onclick = () => startEdit(e);
    const del = el('button', 'ghost del', 'Delete');
    del.onclick = () => remove(e);
    actions.append(edit, del);

    li.append(categoryIcon(e.category), info, el('div', 'item-amt minus', money(e.amount)), actions);
    list.appendChild(li);
  });
}

export function resetForm() {
  state.editingId = null;
  $('form').reset();
  $('date').value = todayStr();
  setCategory('Food');
  $('payment').value = 'UPI';
  $('form-title').textContent = 'Add expense';
  $('save').textContent = 'Add expense';
  $('cancel').hidden = true;
  showError('form-error', '');
}

function startEdit(e) {
  setMode('expense');
  state.editingId = e._id;
  $('title').value = e.title;
  $('amount').value = e.amount;
  $('date').value = e.date.slice(0, 10);
  setCategory(CATEGORIES.includes(e.category) ? e.category : 'Other');
  $('payment').value = e.paymentMethod || 'Cash';
  $('note').value = e.note || '';
  $('form-title').textContent = 'Edit expense';
  $('save').textContent = 'Save changes';
  $('cancel').hidden = false;
  $('title').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function remove(e) {
  if (!confirm(`Delete "${e.title}" (${money(e.amount)})?`)) return;
  try {
    await api('/expenses/' + e._id, { method: 'DELETE' });
    if (state.editingId === e._id) resetForm();
    toast('Expense deleted');
    emit('data:changed');
  } catch (err) {
    toast(err.message);
  }
}

$('form').addEventListener('submit', async ev => {
  ev.preventDefault();
  showError('form-error', '');
  const body = {
    title: $('title').value.trim(),
    amount: $('amount').value,
    date: $('date').value,
    category: $('category').value,
    paymentMethod: $('payment').value,
    note: $('note').value.trim()
  };
  if (!body.title) return showError('form-error', 'Enter a title.');
  if (!(Number(body.amount) > 0)) return showError('form-error', 'Enter an amount above 0.');
  if (!body.date) return showError('form-error', 'Pick a date.');

  const editing = state.editingId;
  try {
    await api('/expenses' + (editing ? '/' + editing : ''), {
      method: editing ? 'PUT' : 'POST',
      body: JSON.stringify(body)
    });
    toast(editing ? 'Changes saved' : 'Expense added');
    $('month').value = body.date.slice(0, 7);
    $('filter-category').value = '';
    resetForm();
    emit('data:changed');
  } catch (err) {
    showError('form-error', err.message);
  }
});

$('cancel').onclick = resetForm;
$('search').addEventListener('input', renderList);
on('data:loaded', renderList);
