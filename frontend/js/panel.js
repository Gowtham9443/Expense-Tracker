import { $ } from './utils.js';

// Switches the side panel between the Income, Expense and Savings forms.
const FORMS = { income: 'income-form', expense: 'form', saving: 'saving-form' };

export function setMode(mode) {
  Object.entries(FORMS).forEach(([key, formId]) => {
    $('mode-' + key).setAttribute('aria-selected', key === mode);
    $(formId).hidden = key !== mode;
  });
}

Object.keys(FORMS).forEach(key => ($('mode-' + key).onclick = () => setMode(key)));
