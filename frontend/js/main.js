import { $ } from './utils.js';
import { api } from './api.js';
import { state } from './state.js';
import { on } from './events.js';
import { initTheme } from './theme.js';
import './auth.js';
import './toolbar.js';
import './export.js';
import { applyUser, closeProfile } from './profile.js';
import { setMode } from './panel.js';
import { resetForm } from './expenses.js';
import { resetIncomeForm } from './income.js';
import { resetSavingForm } from './saving.js';
import { load } from './dashboard.js';

function showAuth() {
  closeProfile();
  $('app-view').hidden = true;
  $('auth-view').hidden = false;
}

function showApp() {
  $('auth-view').hidden = true;
  $('app-view').hidden = false;
  applyUser();
  state.firstLoad = true;
  resetForm();
  resetIncomeForm();
  resetSavingForm();
  setMode('expense');
  load();
}

on('auth:login', showApp);
on('auth:logout', showAuth);

(async function init() {
  initTheme();
  if (!state.token) return showAuth();
  try {
    state.user = (await api('/auth/me')).user;
    showApp();
  } catch {
    showAuth();
  }
})();
