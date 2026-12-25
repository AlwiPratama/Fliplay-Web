// Handler untuk halaman login.html dan register.html
document.addEventListener('DOMContentLoaded', () => {
  const api = window.FlipPlayAPI;
  const flashBanner = document.querySelector('#flash-banner');
  const formError = document.querySelector('#form-error');

  if (flashBanner) {
    const flash = api.consumeFlash();
    if (flash) {
      api.renderFlashBanner(flashBanner, flash);
    }
  }

  function showFormError(message) {
    if (!formError) return;
    formError.textContent = message;
    formError.classList.remove('hidden');
  }

  function hideFormError() {
    if (!formError) return;
    formError.textContent = '';
    formError.classList.add('hidden');
  }

  // [POIN 1 - AUTENTIKASI: Halaman Login (POST /api/auth/login + Simpan Token & Role)]
  // [POIN 5 - LOADING STATE & ERROR: Disable tombol submit & tampilkan error 401/422 per field]
  const loginForm = document.querySelector('#login-form');
  if (loginForm) {
    const emailInput = loginForm.querySelector('#email');
    const prefilled = api.consumePrefillEmail();
    if (prefilled && emailInput) {
      emailInput.value = prefilled;
    }

    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      hideFormError();
      api.clearFieldErrors(loginForm);

      const submitBtn = loginForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent.trim();
      submitBtn.disabled = true;
      submitBtn.textContent = 'Memproses login...';

      const email = loginForm.email.value.trim();
      const password = loginForm.password.value;

      try {
        // Endpoint login memakai fetch via apiFetch dengan skipAuthRedirect
        // agar status 401 (password salah) tampil sebagai pesan error di form.
        const result = await api.apiFetch('/auth/login', {
          method: 'POST',
          skipAuthRedirect: true,
          body: JSON.stringify({ email, password }),
        });

        api.saveAuth(result.token, result.user);
        api.setFlash(
          'success',
          `Selamat datang kembali, ${result.user.name} (${result.user.role})!`
        );
        window.location.href = './index.html';
      } catch (error) {
        if (error.status === 422 && error.body?.errors) {
          api.showFieldErrors(loginForm, error.body.errors);
          showFormError('Periksa kembali email dan password yang kamu masukkan.');
        } else if (error.status === 401) {
          showFormError('Email atau password salah. Silakan coba lagi.');
        } else {
          showFormError(error.message || 'Login gagal. Silakan coba lagi.');
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }

  // [POIN 1 - AUTENTIKASI: Halaman Register (POST /api/auth/register, default role user)]
  // [POIN 5 - LOADING STATE & ERROR: Disable tombol submit & tampilkan error 422 per field]
  const registerForm = document.querySelector('#register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      hideFormError();
      api.clearFieldErrors(registerForm);

      const submitBtn = registerForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent.trim();
      submitBtn.disabled = true;
      submitBtn.textContent = 'Mendaftarkan akun...';

      const name = registerForm.name.value.trim();
      const email = registerForm.email.value.trim();
      const password = registerForm.password.value;

      try {
        await api.apiFetch('/auth/register', {
          method: 'POST',
          skipAuthRedirect: true,
          body: JSON.stringify({ name, email, password }),
        });

        api.setPrefillEmail(email);
        api.setFlash(
          'success',
          'Registrasi berhasil! Silakan login menggunakan akun yang baru dibuat.'
        );
        window.location.href = './login.html';
      } catch (error) {
        if (error.status === 422 && error.body?.errors) {
          api.showFieldErrors(registerForm, error.body.errors);
          showFormError('Registrasi gagal. Periksa pesan error pada setiap kolom.');
        } else {
          showFormError(error.message || 'Registrasi gagal. Silakan coba lagi.');
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }
});
