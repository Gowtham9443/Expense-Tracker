import { $, el, fmtDate, money, showError, todayStr, toast } from './utils.js';
import { api } from './api.js';
import { SAVING_KINDS, state } from './state.js';
import { emit, on } from './events.js';
import { setMode } from './panel.js';
import { typeBadge } from './icons.js';

SAVING_KINDS.forEach(k => $('sav-kind').add(new Option(k, k)));

function renderSavings() {
  const list = $('saving-list');
  list.replaceChildren();
  if (!state.savings.length) {
    list.appendChild(el('li', 'empty', 'No savings added for this month.'));
    return;
  }
  state.savings.forEach(sv => {
    const li = el('li', 'item');
    const info = el('div');
    info.append(
      el('div', 'item-title', sv.kind),
      el('div', 'item-meta', [fmtDate(sv.date), sv.note].filter(Boolean).join(' | '))
    );
    const actions = el('div', 'item-actions');
    const edit = el('button', 'ghost', 'Edit');
    edit.onclick = () => startEdit(sv);
    const del = el('button', 'ghost del', 'Delete');
    del.onclick = () => remove(sv);
    actions.append(edit, del);
    li.append(typeBadge('up'), info, el('div', 'item-amt save', money(sv.amount)), actions);
    list.appendChild(li);
  });
}

export function resetSavingForm() {
  state.editingSavingId = null;
  $('saving-form').reset();
  $('sav-date').value = todayStr();
  $('sav-kind').value = 'Emergency fund';
  $('saving-form-title').textContent = 'Add savings';
  $('sav-save').textContent = 'Add savings';
  $('sav-cancel').hidden = true;
  showError('saving-error', '');
}

function startEdit(sv) {
  setMode('saving');
  state.editingSavingId = sv._id;
  $('sav-kind').value = sv.kind;
  $('sav-amount').value = sv.amount;
  $('sav-date').value = sv.date.slice(0, 10);
  $('sav-note').value = sv.note || '';
  $('saving-form-title').textContent = 'Edit savings';
  $('sav-save').textContent = 'Save changes';
  $('sav-cancel').hidden = false;
  $('sav-amount').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function remove(sv) {
  if (!confirm(`Delete ${sv.kind} savings (${money(sv.amount)})?`)) return;
  try {
    await api('/savings/' + sv._id, { method: 'DELETE' });
    if (state.editingSavingId === sv._id) resetSavingForm();
    toast('Savings deleted');
    emit('data:changed');
  } catch (err) {
    toast(err.message);
  }
}

$('saving-form').addEventListener('submit', async ev => {
  ev.preventDefault();
  showError('saving-error', '');
  const body = {
    kind: $('sav-kind').value,
    amount: $('sav-amount').value,
    date: $('sav-date').value,
    note: $('sav-note').value.trim()
  };
  if (!(Number(body.amount) > 0)) return showError('saving-error', 'Enter an amount above 0.');
  if (!body.date) return showError('saving-error', 'Pick a date.');

  const editing = state.editingSavingId;
  try {
    await api('/savings' + (editing ? '/' + editing : ''), {
      method: editing ? 'PUT' : 'POST',
      body: JSON.stringify(body)
    });
    toast(editing ? 'Changes saved' : 'Savings added');
    $('month').value = body.date.slice(0, 7);
    resetSavingForm();
    emit('data:changed');
  } catch (err) {
    showError('saving-error', err.message);
  }
});

$('sav-cancel').onclick = resetSavingForm;
on('data:loaded', renderSavings);
