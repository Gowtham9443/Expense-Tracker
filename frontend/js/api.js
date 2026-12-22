import { API_URL } from './config.js';
import { state } from './state.js';
import { emit } from './events.js';

// Render's free plan sleeps when idle; the first request can fail while it wakes up, so retry a few times.
async function fetchWithRetry(url, options, tries = 4, delayMs = 5000) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      return await fetch(url, options);
    } catch (err) {
      lastErr = err;
      if (i < tries - 1) await new Promise(r => setTimeout(r, delayMs));
    }
  }
  throw lastErr;
}

const unreachable = () =>
  new Error(`Cannot reach the server (${API_URL}). Check that the backend is running and allows this site.`);

// Single place that talks to the backend.
export async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (state.token) headers.Authorization = 'Bearer ' + state.token;

  let res;
  try {
    res = await fetchWithRetry(API_URL + path, { ...options, headers });
  } catch {
    throw unreachable();
  }

  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && state.token && !path.startsWith('/auth/login')) {
    emit('auth:expired');
    throw new Error(data.error || 'Session expired. Log in again.');
  }
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Download a file (PDF, Excel...) from the backend as a Blob.
export async function apiBlob(path) {
  const headers = {};
  if (state.token) headers.Authorization = 'Bearer ' + state.token;

  let res;
  try {
    res = await fetchWithRetry(API_URL + path, { headers });
  } catch {
    throw unreachable();
  }
  if (res.status === 401) {
    emit('auth:expired');
    throw new Error('Session expired. Log in again.');
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Download failed');
  }
  return res.blob();
}
