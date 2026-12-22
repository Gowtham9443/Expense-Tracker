import { $, money, round2, sumOf, toast } from './utils.js';
import { api } from './api.js';
import { state } from './state.js';
import { emit, on } from './events.js';
import { setMode } from './panel.js';
import { renderDaily, renderDonut } from './charts.js';

const monthQuery = () => '?month=' + $('month').value;

function listQuery() {
  const p = new URLSearchParams({ month: $('month').value });
  if ($('filter-category').value) p.set('category', $('filter-category').value);
  return '?' + p.toString();
}

export async function load() {
  try {
    const [expenses, summary, incomes, savings] = await Promise.all([
      api('/expenses' + listQuery()),
      api('/expenses/summary' + monthQuery()),
      api('/income' + monthQuery()),
      api('/savings' + monthQuery())
    ]);
    state.expenses = expenses;
    state.summary = summary;
    state.incomes = incomes;
    state.savings = savings;

    renderSummary();
    emit('data:loaded');

    if (state.firstLoad) {
      state.firstLoad = false;
      if (!incomes.length) setMode('income'); // salary comes first
    }
  } catch (err) {
    toast(err.message);
  }
}

function setMeter(boxId, fillId, textId, spent, limit, text) {
  const box = $(boxId);
  if (!(limit > 0)) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  box.classList.toggle('over', spent > limit);
  $(fillId).style.width = Math.min(100, (spent / limit) * 100) + '%';
  $(textId).textContent = text;
}

function renderSummary() {
  const s = state.summary;
  const income = sumOf(state.incomes);
  const spent = round2(s.total);
  const saved = sumOf(state.savings);
  const balance = round2(income - spent - saved);

  $('salary-callout').hidden = income > 0;

  $('balance').textContent = money(balance);
  $('balance').classList.toggle('neg', balance < 0);
  $('balance-label').textContent =
    income === 0 ? 'Balance this month' : balance < 0 ? 'Overspent this month' : 'Left this month';
  $('income-total').textContent = money(income);
  $('total').textContent = money(spent);
  $('saved').textContent = money(saved);
  const savedPct = income > 0 ? ` | saved ${Math.round((saved / income) * 100)}% of income` : '';
  $('total-meta').textContent =
    (s.count ? `${s.count} expense${s.count > 1 ? 's' : ''} this month` : 'No expenses this month yet') + savedPct;

  setMeter('income-bar', 'income-fill', 'income-text', spent + saved, income,
    `${Math.round((spent / income) * 100)}% spent | ${Math.round((saved / income) * 100)}% saved`);

  const budget = state.user.monthlyBudget;
  setMeter('budget', 'budget-fill', 'budget-text', spent, budget,
    spent > budget
      ? `${money(spent - budget)} over your ${money(budget)} budget`
      : `${money(budget - spent)} left of your ${money(budget)} budget`);

  renderDonut(s.byCategory, spent);
  renderDaily(s.byDay, $('month').value);
}

on('data:changed', load);
