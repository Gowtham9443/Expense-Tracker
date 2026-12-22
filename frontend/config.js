// Frontend settings.
// Uses the hosted Render backend everywhere. To test against a local backend,
// open the site with ?api=local once (saved in this browser); use ?api=hosted to switch back.
const HOSTED_API_URL = 'https://exp-t1.onrender.com/api';
const LOCAL_API_URL = 'http://localhost:3000/api';

try {
  const q = new URLSearchParams(location.search).get('api');
  if (q === 'local') localStorage.setItem('apiTarget', 'local');
  if (q === 'hosted') localStorage.removeItem('apiTarget');
} catch (e) {}

let useLocal = false;
try { useLocal = localStorage.getItem('apiTarget') === 'local'; } catch (e) {}

window.APP_CONFIG = { API_URL: useLocal ? LOCAL_API_URL : HOSTED_API_URL };
