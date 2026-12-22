import { $, todayStr } from './utils.js';
import { CATEGORIES } from './state.js';
import { emit } from './events.js';

CATEGORIES.forEach(c => $('filter-category').add(new Option(c, c)));
$('month').value = todayStr().slice(0, 7);

function shiftMonth(delta) {
  const [y, m] = $('month').value.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  $('month').value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  emit('data:changed');
}

$('prev').onclick = () => shiftMonth(-1);
$('next').onclick = () => shiftMonth(1);
$('month').addEventListener('change', () => emit('data:changed'));
$('filter-category').addEventListener('change', () => emit('data:changed'));
