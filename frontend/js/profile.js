import { $, initial, showError, toast } from './utils.js';
import { api } from './api.js';
import { state } from './state.js';
import { emit } from './events.js';

export function applyUser() {
  const u = state.user;
  const first = u.name.split(' ')[0];
  const h = new Date().getHours();
  $('avatar-sm').textContent = initial(u.name);
  $('header-name').textContent = first;
  $('greeting').textContent = `${h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'}, ${first}`;
  $('amount-label').textContent = `Amount (${u.currency})`;
  $('inc-amount-label').textContent = `Amount (${u.currency})`;
  $('sav-amount-label').textContent = `Amount (${u.currency})`;
}

function openProfile() {
  const u = state.user;
  $('avatar-lg').textContent = initial(u.name);
  $('profile-title').textContent = u.name;
  $('profile-email').textContent = u.email;
  $('profile-since').textContent =
    'Member since ' + new Date(u.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  $('p-name').value = u.name;
  $('p-phone').value = u.phone || '';
  $('p-occupation').value = u.occupation || '';
  $('p-city').value = u.city || '';
  $('p-currency').value = u.currency;
  $('p-budget').value = u.monthlyBudget || '';
  $('password-form').reset();
  showError('profile-error', '');
  showError('password-error', '');
  $('profile-dialog').showModal();
}

export function closeProfile() {
  if ($('profile-dialog').open) $('profile-dialog').close();
}

$('open-profile').onclick = openProfile;
$('close-profile').onclick = closeProfile;
$('profile-dialog').addEventListener('click', e => {
  if (e.target === $('profile-dialog')) closeProfile();
});

$('profile-form').addEventListener('submit', async e => {
  e.preventDefault();
  showError('profile-error', '');
  if (!$('p-name').value.trim()) return showError('profile-error', 'Enter your name.');
  try {
    const { user } = await api('/auth/me', {
      method: 'PUT',
      body: JSON.stringify({
        name: $('p-name').value,
        phone: $('p-phone').value,
        occupation: $('p-occupation').value,
        city: $('p-city').value,
        currency: $('p-currency').value,
        monthlyBudget: $('p-budget').value || 0
      })
    });
    state.user = user;
    applyUser();
    $('avatar-lg').textContent = initial(user.name);
    $('profile-title').textContent = user.name;
    toast('Profile saved');
    emit('data:changed');
  } catch (err) {
    showError('profile-error', err.message);
  }
});

$('password-form').addEventListener('submit', async e => {
  e.preventDefault();
  showError('password-error', '');
  if ($('pw-new').value.length < 8) return showError('password-error', 'New password must be at least 8 characters.');
  try {
    await api('/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ current: $('pw-current').value, next: $('pw-new').value })
    });
    $('password-form').reset();
    toast('Password updated');
  } catch (err) {
    showError('password-error', err.message);
  }
});
