import { $, toast } from './utils.js';
import { apiBlob } from './api.js';

const menu = $('export-menu');
const pop = $('export-pop');
const toggle = $('export');

function setOpen(open) {
  pop.hidden = !open;
  toggle.setAttribute('aria-expanded', open);
}

toggle.addEventListener('click', e => {
  e.stopPropagation();
  setOpen(pop.hidden);
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setOpen(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') setOpen(false);
});

async function download(format, button) {
  const scope = $('export-scope').value;
  const month = $('month').value;
  const slug = scope === 'month' ? month : scope === 'year' ? month.slice(0, 4) : 'all';
  const query = new URLSearchParams({ format, scope, month });

  button.disabled = true;
  toggle.textContent = 'Preparing...';
  try {
    const blob = await apiBlob('/export?' + query.toString());
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `expenses-${slug}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
    toast(`${format.toUpperCase()} downloaded`);
    setOpen(false);
  } catch (err) {
    toast(err.message);
  } finally {
    button.disabled = false;
    toggle.textContent = 'Download';
  }
}

pop.querySelectorAll('[data-format]').forEach(btn =>
  btn.addEventListener('click', () => download(btn.dataset.format, btn))
);
