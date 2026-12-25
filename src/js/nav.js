// [POIN 2 - ROLE & AKSES HALAMAN: Menyesuaikan Menu Creator Studio Berdasarkan Role]
// Menu Creator Studio hanya tampil jika pengguna login dengan role 'creator'.
(function (global) {
  function renderNavigation() {
    const api = global.FlipPlayAPI;
    if (!api) return;

    const token = api.getToken();
    const role = api.getUserRole();
    const user = api.getUser();
    const isLoggedIn = Boolean(token);
    const isCreator = isLoggedIn && role === 'creator';

    // Menu Creator Studio (desktop & mobile)
    document.querySelectorAll('[data-creator-only]').forEach((el) => {
      el.classList.toggle('is-hidden', !isCreator);
      el.classList.toggle('hidden', !isCreator);
    });

    // Tombol guest (Masuk / Daftar)
    document.querySelectorAll('[data-guest-only]').forEach((el) => {
      el.classList.toggle('is-hidden', isLoggedIn);
    });

    // Area user aktif (Nama, role badge, tombol Logout)
    document.querySelectorAll('[data-auth-only]').forEach((el) => {
      el.classList.toggle('is-hidden', !isLoggedIn);
    });

    document.querySelectorAll('[data-user-name]').forEach((el) => {
      el.textContent = user?.name || 'Pengguna';
    });

    document.querySelectorAll('[data-user-role]').forEach((el) => {
      el.textContent = role || 'user';
    });
  }

  function initNavigation() {
    renderNavigation();

    // Toggle menu mobile
    const menuToggle = document.querySelector('#menu-toggle');
    const mobileMenu = document.querySelector('#mobile-menu');
    if (menuToggle && mobileMenu) {
      menuToggle.addEventListener('click', () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', String(!isExpanded));
        mobileMenu.classList.toggle('hidden', isExpanded);
      });
    }

    // [POIN 1 - AUTENTIKASI: Tombol Logout dengan Loading State]
    document.querySelectorAll('[data-logout-btn]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const originalText = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Keluar...';
        try {
          await global.FlipPlayAPI.logout();
        } finally {
          btn.disabled = false;
          btn.textContent = originalText;
        }
      });
    });
  }

  global.FlipPlayNav = {
    renderNavigation,
    initNavigation,
  };

  document.addEventListener('DOMContentLoaded', initNavigation);
})(window);
