// Backend URL: /config.js (window.APP_CONFIG) wins; otherwise localhost on localhost, hosted API anywhere else.
const isLocalHost = ['localhost', '127.0.0.1'].includes(location.hostname);
const FALLBACK_API = isLocalHost ? 'http://localhost:3000/api' : 'https://exp-tr-bk-145.onrender.com/api';
export const API_URL = (window.APP_CONFIG && window.APP_CONFIG.API_URL) || FALLBACK_API;
