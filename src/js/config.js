// [POIN 6 - KONFIGURASI: Base URL API Terpusat]
// Konfigurasi terpusat Base URL API FlipPlay.
// Untuk environment production (mis. Vercel), cukup ubah nilai ini atau set
// window.FLIPPLAY_ENV = { API_BASE_URL: 'https://domain-api.up.railway.app/api' }
// sebelum memuat config.js.
(function (global) {
  const defaultBaseUrl = 'http://localhost:8000/api';
  const configuredUrl =
    (global.FLIPPLAY_ENV && global.FLIPPLAY_ENV.API_BASE_URL) || defaultBaseUrl;

  global.API_BASE_URL = String(configuredUrl).replace(/\/+$/, '');
})(window);
