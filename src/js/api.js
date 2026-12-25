// Modul terpusat untuk komunikasi API (apiFetch), manajemen token JWT,
// penanganan sesi kedaluwarsa (401), flash message, dan utilitas UI.
(function (global) {
  const STORAGE_KEYS = {
    token: 'token',
    role: 'userRole',
    user: 'user',
    flash: 'flipplay_flash',
    prefillEmail: 'flipplay_prefill_email',
  };

  function getToken() {
    return localStorage.getItem(STORAGE_KEYS.token);
  }

  function getUserRole() {
    return localStorage.getItem(STORAGE_KEYS.role);
  }

  function getUser() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.user);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  // [POIN 1 - AUTENTIKASI: Simpan & Hapus Token JWT serta Role di localStorage]
  function saveAuth(token, user) {
    if (token) {
      localStorage.setItem(STORAGE_KEYS.token, token);
    }
    if (user) {
      localStorage.setItem(STORAGE_KEYS.role, user.role || 'user');
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    }
  }

  function clearAuth() {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.role);
    localStorage.removeItem(STORAGE_KEYS.user);
  }

  function setFlash(type, message) {
    try {
      sessionStorage.setItem(
        STORAGE_KEYS.flash,
        JSON.stringify({ type, message })
      );
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
  }

  function consumeFlash() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEYS.flash);
      if (!raw) return null;
      sessionStorage.removeItem(STORAGE_KEYS.flash);
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function setPrefillEmail(email) {
    try {
      sessionStorage.setItem(STORAGE_KEYS.prefillEmail, email);
    } catch {
      // Abaikan
    }
  }

  function consumePrefillEmail() {
    try {
      const email = sessionStorage.getItem(STORAGE_KEYS.prefillEmail);
      if (email) sessionStorage.removeItem(STORAGE_KEYS.prefillEmail);
      return email || '';
    } catch {
      return '';
    }
  }

  // [POIN 5 - PENANGANAN ERROR: Token Kedaluwarsa / Dihapus (401) -> Redirect ke Login]
  function handleExpiredSession(
    customMessage = 'Sesi kamu telah berakhir atau token tidak valid. Silakan login kembali.'
  ) {
    clearAuth();
    setFlash('warning', customMessage);
    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage !== 'login.html') {
      window.location.href = './login.html';
    }
  }

  // [POIN 6 - KONFIGURASI: Fungsi Fetch Terpusat (apiFetch)]
  // [POIN 1 - AUTENTIKASI: Otomatis melampirkan Authorization: Bearer <token>]
  // [POIN 4 - FILE UPLOAD: Tidak menyetel Content-Type manual saat body adalah FormData]
  // [POIN 5 - PENANGANAN ERROR: Deteksi global 401 & parsing error 403/422/404/500]
  async function apiFetch(endpoint, options = {}) {
    const { skipAuthRedirect = false, headers: customHeaders = {}, ...restOptions } = options;
    const token = getToken();

    const headers = {
      Accept: 'application/json',
      ...customHeaders,
    };

    const isFormData = restOptions.body instanceof FormData;
    if (!isFormData && restOptions.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    let response;
    try {
      response = await fetch(`${global.API_BASE_URL}${endpoint}`, {
        ...restOptions,
        headers,
      });
    } catch {
      const networkError = new Error(
        'Tidak dapat terhubung ke server API. Pastikan backend Laravel berjalan di ' +
          global.API_BASE_URL
      );
      networkError.status = 0;
      throw networkError;
    }

    if (response.status === 401) {
      const errorBody = await response.json().catch(() => null);
      if (!skipAuthRedirect) {
        handleExpiredSession(
          'Sesi kamu telah berakhir atau belum login. Silakan login kembali.'
        );
      }
      const error = new Error(
        errorBody?.message || 'Sesi berakhir, silakan login ulang.'
      );
      error.status = 401;
      error.body = errorBody;
      throw error;
    }

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      const error = new Error(
        errorBody?.message || `Terjadi kesalahan pada server (HTTP ${response.status}).`
      );
      error.status = response.status;
      error.body = errorBody;
      throw error;
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  }

  // [POIN 1 - AUTENTIKASI: Logout (POST /api/auth/logout + Hapus Token Lokal)]
  async function logout() {
    try {
      if (getToken()) {
        await apiFetch('/auth/logout', {
          method: 'POST',
          skipAuthRedirect: true,
        });
      }
    } catch {
      // Tetap hapus token lokal walaupun server gagal/token sudah kedaluwarsa
    } finally {
      clearAuth();
      setFlash('success', 'Kamu berhasil logout. Token telah dihapus.');
      window.location.href = './login.html';
    }
  }

  // [POIN 5 - PENANGANAN ERROR: Menampilkan Pesan Error Validasi 422 per Field]
  function showFieldErrors(form, errors) {
    if (!form || !errors) return;
    Object.entries(errors).forEach(([rawField, messages]) => {
      const field = rawField.split('.')[0];
      const errorEl = form.querySelector(`#error-${field}`);
      if (errorEl) {
        errorEl.textContent = Array.isArray(messages) ? messages[0] : String(messages);
        errorEl.classList.remove('hidden');
      }
      const inputEl = form.querySelector(`[name="${field}"], #${field}`);
      if (inputEl) {
        inputEl.classList.add('border-coral');
        inputEl.setAttribute('aria-invalid', 'true');
      }
    });
  }

  function clearFieldErrors(form) {
    if (!form) return;
    form.querySelectorAll('[id^="error-"]').forEach((el) => {
      el.textContent = '';
      el.classList.add('hidden');
    });
    form.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
      el.classList.remove('border-coral');
      el.removeAttribute('aria-invalid');
    });
  }

  function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = String(text ?? '');
    return div.innerHTML;
  }

  function createFallbackPoster(item) {
    const palettes = [
      ['#142d4e', '#62b6cb', '#f2d492'],
      ['#351f3b', '#d66b75', '#f6c177'],
      ['#153c3a', '#47a992', '#f3d77c'],
      ['#32234f', '#8875d1', '#f3b7a1'],
    ];
    const [bg, accent, highlight] = palettes[Number(item.id || 0) % palettes.length];
    const title = String(item.title || 'FlipPlay');
    const genres = Array.isArray(item.genres) ? item.genres : [];
    const lines = [];
    let line = '';
    title.split(/\s+/).forEach((word) => {
      const next = line ? `${line} ${word}` : word;
      if (next.length > 18 && line) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    });
    if (line) lines.push(line);

    const titleMarkup = lines
      .slice(0, 4)
      .map(
        (t, i) =>
          `<text x="32" y="${432 + i * 34}" fill="#fff" font-family="Arial, sans-serif" font-size="26" font-weight="700">${escapeHTML(t)}</text>`
      )
      .join('');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="#101827"/></linearGradient>
        <radialGradient id="glow"><stop stop-color="${highlight}" stop-opacity=".88"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="400" height="600" fill="url(#bg)"/>
      <circle cx="270" cy="210" r="170" fill="url(#glow)"/>
      <path d="M-30 390 130 205l70 85 75-112 155 212v210H-30Z" fill="${accent}" opacity=".72"/>
      <path d="m-30 450 135-115 90 90 105-120 130 120v205H-30Z" fill="#101827" opacity=".74"/>
      <circle cx="290" cy="170" r="40" fill="${highlight}" opacity=".9"/>
      <text x="32" y="54" fill="#d7f36a" font-family="Arial, sans-serif" font-size="14" font-weight="700" letter-spacing="2">${escapeHTML(String(item.type || 'MEDIA').toUpperCase())}</text>
      ${titleMarkup}
      <text x="32" y="570" fill="#fff" fill-opacity=".75" font-family="Arial, sans-serif" font-size="14">${escapeHTML(genres.slice(0, 2).join(' · ') || 'FlipPlay')}</text>
    </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function renderFlashBanner(containerEl, flash) {
    if (!containerEl || !flash || !flash.message) return;

    const styles = {
      success: 'border-accent bg-panel text-accent',
      warning: 'border-coral bg-panel text-coral',
      error: 'border-coral bg-panel text-coral',
      info: 'border-sky bg-panel text-sky',
    };

    containerEl.className = `mb-6 rounded-2xl border px-4 py-3.5 text-sm font-medium ${styles[flash.type] || styles.info}`;
    containerEl.textContent = flash.message;
    containerEl.classList.remove('hidden');
  }

  global.FlipPlayAPI = {
    getToken,
    getUserRole,
    getUser,
    saveAuth,
    clearAuth,
    setFlash,
    consumeFlash,
    setPrefillEmail,
    consumePrefillEmail,
    handleExpiredSession,
    apiFetch,
    logout,
    showFieldErrors,
    clearFieldErrors,
    escapeHTML,
    createFallbackPoster,
    renderFlashBanner,
  };
})(window);
