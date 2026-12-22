import { $, el, fmtDate, money, showError, todayStr, toast } from './utils.js';
import { api } from './api.js';
import { INCOME_SOURCES, state } from './state.js';
import { emit, on } from './events.js';
import { setMode } from './panel.js';
import { typeBadge } from './icons.js';

INCOME_SOURCES.forEach(s => $('inc-source').add(new Option(s, s)));

function renderIncome() {
  const list = $('income-list');
  list.replaceChildren();
  if (!state.incomes.length) {
    list.appendChild(el('li', 'empty', 'No income added for this month.'));
    return;
  }
  state.incomes.forEach(i => {
    const li = el('li', 'item');
    const info = el('div');
    info.append(
      el('div', 'item-title', i.source),
      el('div', 'item-meta', [fmtDate(i.date), i.note].filter(Boolean).join(' | '))
    );
    const actions = el('div', 'item-actions');
    const edit = el('button', 'ghost', 'Edit');
    edit.onclick = () => startEdit(i);
    const del = el('button', 'ghost del', 'Delete');
    del.onclick = () => remove(i);
    actions.append(edit, del);
    li.append(typeBadge('plus'), info, el('div', 'item-amt plus', money(i.amount)), actions);
    list.appendChild(li);
  });
}

export function resetIncomeForm() {
  state.editingIncomeId = null;
  $('income-form').reset();
  $('inc-date').value = todayStr();
  $('inc-source').value = 'Salary';
  $('income-form-title').textContent = 'Add income';
  $('inc-save').textContent = 'Add income';
  $('inc-cancel').hidden = true;
  showError('income-error', '');
}

function startEdit(i) {
  setMode('income');
  state.editingIncomeId = i._id;
  $('inc-source').value = i.source;
  $('inc-amount').value = i.amount;
  $('inc-date').value = i.date.slice(0, 10);
  $('inc-note').value = i.note || '';
  $('income-form-title').textContent = 'Edit income';
  $('inc-save').textContent = 'Save changes';
  $('inc-cancel').hidden = false;
  $('inc-amount').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function remove(i) {
  if (!confirm(`Delete ${i.source} (${money(i.amount)})?`)) return;
  try {
    await api('/income/' + i._id, { method: 'DELETE' });
    if (state.editingIncomeId === i._id) resetIncomeForm();
    toast('Income deleted');
    emit('data:changed');
  } catch (err) {
    toast(err.message);
  }
}

$('income-form').addEventListener('submit', async ev => {
  ev.preventDefault();
  showError('income-error', '');
  const body = {
    source: $('inc-source').value,
    amount: $('inc-amount').value,
    date: $('inc-date').value,
    note: $('inc-note').value.trim()
  };
  if (!(Number(body.amount) > 0)) return showError('income-error', 'Enter an amount above 0.');
  if (!body.date) return showError('income-error', 'Pick a date.');

  const editing = state.editingIncomeId;
  try {
    await api('/income' + (editing ? '/' + editing : ''), {
      method: editing ? 'PUT' : 'POST',
      body: JSON.stringify(body)
    });
    toast(editing ? 'Changes saved' : 'Income added');
    $('month').value = body.date.slice(0, 7);
    resetIncomeForm();
    emit('data:changed');
    if (!editing) setMode('expense'); // salary done, next: expenses
  } catch (err) {
    showError('income-error', err.message);
  }
});

$('inc-cancel').onclick = resetIncomeForm;

$('callout-add').onclick = () => {
  setMode('income');
  $('inc-amount').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

$('callout-copy').onclick = async () => {
  try {
    await api('/income/copy-salary', { method: 'POST', body: JSON.stringify({ month: $('month').value }) });
    toast("Last month's salary copied");
    emit('data:changed');
    setMode('expense');
  } catch (err) {
    toast(err.message);
  }
};

on('data:loaded', renderIncome);
