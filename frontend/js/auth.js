import { $, showError, toast } from './utils.js';
import { api } from './api.js';
import { state } from './state.js';
import { emit, on } from './events.js';

function switchTab(which) {
  const login = which === 'login';
  $('tab-login').setAttribute('aria-selected', login);
  $('tab-register').setAttribute('aria-selected', !login);
  $('login-form').hidden = !login;
  $('register-form').hidden = login;
  $('auth-title').textContent = login ? 'Welcome back' : 'Create your account';
  $('auth-sub').textContent = login
    ? 'Log in to see your balance.'
    : 'Takes a minute. You can fill in the details later.';
}

export function setSession(data) {
  state.token = data.token;
  state.user = data.user;
  localStorage.setItem('token', data.token);
  emit('auth:login');
}

export function logout() {
  localStorage.removeItem('token');
  state.token = null;
  state.user = null;
  state.expenses = [];
  state.incomes = [];
  emit('auth:logout');
}

on('auth:expired', () => {
  logout();
  toast('Session expired. Log in again.');
});

$('tab-login').onclick = () => switchTab('login');
$('tab-register').onclick = () => switchTab('register');
$('to-register').onclick = () => switchTab('register');
$('to-login').onclick = () => switchTab('login');
$('logout').onclick = logout;

$('login-form').addEventListener('submit', async e => {
  e.preventDefault();
  showError('login-error', '');
  try {
    setSession(await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: $('login-email').value, password: $('login-password').value })
    }));
    $('login-form').reset();
  } catch (err) {
    showError('login-error', err.message);
  }
});

$('register-form').addEventListener('submit', async e => {
  e.preventDefault();
  showError('register-error', '');
  const name = $('reg-name').value.trim();
  const email = $('reg-email').value.trim();
  const password = $('reg-password').value;
  if (!name) return showError('register-error', 'Enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showError('register-error', 'Enter a valid email.');
  if (password.length < 8) return showError('register-error', 'Password must be at least 8 characters.');
  try {
    setSession(await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name, email, password,
        phone: $('reg-phone').value,
        occupation: $('reg-occupation').value,
        city: $('reg-city').value,
        currency: $('reg-currency').value,
        monthlyBudget: $('reg-budget').value || 0
      })
    }));
    $('register-form').reset();
    switchTab('login');
  } catch (err) {
    showError('register-error', err.message);
  }
});

// Show / hide password
document.querySelectorAll('.pw-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = btn.parentElement.querySelector('input');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.textContent = show ? 'Hide' : 'Show';
    btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
});
