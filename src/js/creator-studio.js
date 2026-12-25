// Creator Studio: Route guard berbasis role, CRUD konten (POST/PATCH/DELETE),
// upload file cover via FormData + method spoofing _method=PATCH,
// loading state, validasi error per field (422), serta penanganan 401 & 403.
(function () {
  const api = window.FlipPlayAPI;

  // [POIN 2 - ROLE & AKSES HALAMAN: Route Guard Creator Studio]
  // Jika belum login atau role bukan 'creator', langsung dialihkan ke login.html
  const token = api.getToken();
  const role = api.getUserRole();

  if (!token) {
    api.setFlash(
      'warning',
      'Silakan login terlebih dahulu untuk mengakses Creator Studio.'
    );
    window.location.replace('./login.html');
    return;
  }

  if (role !== 'creator') {
    api.setFlash(
      'error',
      'Akses ditolak (403): Halaman Creator Studio hanya untuk akun dengan role creator.'
    );
    window.location.replace('./login.html');
    return;
  }

  // ===== 2. Inisialisasi Studio setelah DOM siap =====
  document.addEventListener('DOMContentLoaded', () => {
    const studioWorkspace = document.querySelector('#studio-workspace');
    const forbiddenPanel = document.querySelector('#forbidden-panel');
    const forbiddenMessage = document.querySelector('#forbidden-message');
    const studioBanner = document.querySelector('#studio-banner');

    const form = document.querySelector('#media-form');
    const formModeBadge = document.querySelector('#form-mode-badge');
    const formHeading = document.querySelector('#form-heading');
    const formGeneralError = document.querySelector('#form-general-error');
    const cancelEditBtn = document.querySelector('#cancel-edit-btn');
    const submitBtn = document.querySelector('#submit-media-btn');
    const fileInput = document.querySelector('#file_path');
    const fileHelper = document.querySelector('#file-helper');
    const customGenresInput = document.querySelector('#custom-genres');
    const coverPreviewWrap = document.querySelector('#cover-preview-wrap');
    const coverPreview = document.querySelector('#cover-preview');
    const coverPreviewLabel = document.querySelector('#cover-preview-label');
    const coverPreviewLink = document.querySelector('#cover-preview-link');

    const studioCount = document.querySelector('#studio-count');
    const studioLoading = document.querySelector('#studio-loading');
    const studioError = document.querySelector('#studio-error');
    const studioErrorText = document.querySelector('#studio-error-text');
    const studioRetryBtn = document.querySelector('#studio-retry-btn');
    const refreshListBtn = document.querySelector('#refresh-list-btn');
    const studioList = document.querySelector('#studio-list');
    const studioPagination = document.querySelector('#studio-pagination');

    let editingId = null;
    let currentPage = 1;
    let studioItems = [];

    studioWorkspace.classList.remove('hidden');

    function showStudioBanner(type, message, includeHomeLink = false) {
      const styles = {
        success: 'border-accent bg-panel text-accent',
        error: 'border-coral bg-panel text-coral',
        info: 'border-sky bg-panel text-sky',
      };
      studioBanner.className = `mt-6 rounded-2xl border px-4 py-3.5 text-sm font-medium ${styles[type] || styles.info}`;
      studioBanner.innerHTML = '';
      const span = document.createElement('span');
      span.textContent = message;
      studioBanner.appendChild(span);

      if (includeHomeLink) {
        const link = document.createElement('a');
        link.href = './index.html';
        link.className = 'ml-3 underline font-bold text-main hover:text-accent';
        link.textContent = 'Lihat di Halaman Utama ↗';
        studioBanner.appendChild(link);
      }
      studioBanner.classList.remove('hidden');
    }

    function hideStudioBanner() {
      studioBanner.classList.add('hidden');
      studioBanner.textContent = '';
    }

    function showFormGeneralError(message) {
      formGeneralError.textContent = message;
      formGeneralError.classList.remove('hidden');
    }

    function hideFormGeneralError() {
      formGeneralError.textContent = '';
      formGeneralError.classList.add('hidden');
    }

    // [POIN 2 - ROLE & AKSES HALAMAN: Penanganan 403 Forbidden dari Backend tanpa Crash]
    function showForbiddenState(message) {
      studioWorkspace.classList.add('hidden');
      forbiddenMessage.textContent =
        message || 'Forbidden: role Anda tidak memiliki akses ke Creator Studio.';
      forbiddenPanel.classList.remove('hidden');
    }

    // [POIN 5 - LOADING STATE: Indikator Loading Daftar Konten Creator Studio]
    function setListLoading(isLoading) {
      studioLoading.classList.toggle('hidden', !isLoading);
      refreshListBtn.disabled = isLoading;
      if (isLoading) {
        studioError.classList.add('hidden');
        studioList.innerHTML = '';
        studioPagination.innerHTML = '';
      }
    }

    function resetPreview() {
      coverPreviewWrap.classList.add('hidden');
      coverPreviewWrap.classList.remove('flex');
      coverPreview.src = '';
      coverPreviewLabel.textContent = '';
      coverPreviewLink.classList.add('hidden');
      coverPreviewLink.href = '#';
    }

    function showPreview(src, label, externalUrl = null) {
      coverPreview.src = src;
      coverPreviewLabel.textContent = label;
      if (externalUrl) {
        coverPreviewLink.href = externalUrl;
        coverPreviewLink.classList.remove('hidden');
      } else {
        coverPreviewLink.classList.add('hidden');
      }
      coverPreviewWrap.classList.remove('hidden');
      coverPreviewWrap.classList.add('flex');
    }

    function resetFormMode() {
      editingId = null;
      form.reset();
      api.clearFieldErrors(form);
      hideFormGeneralError();
      resetPreview();
      formModeBadge.textContent = 'TAMBAH KONTEN BARU';
      formHeading.textContent = 'Publikasikan Media';
      submitBtn.textContent = 'Simpan Konten';
      fileHelper.textContent =
        'File dikirim menggunakan FormData dan disimpan di Laravel Storage.';
      cancelEditBtn.classList.add('hidden');
    }

    function enterEditMode(item) {
      editingId = item.id;
      api.clearFieldErrors(form);
      hideFormGeneralError();

      form.title.value = item.title ?? '';
      form.type.value = item.type ?? '';
      form.status.value = item.status ?? '';
      form.rating.value = item.rating ?? '';
      form.year.value = item.year ?? '';
      form.length.value = item.length ?? '';
      form.summary.value = item.summary ?? '';
      fileInput.value = '';

      // Centang checkbox genre yang cocok, sisanya masukkan ke custom-genres
      const presetValues = new Set();
      const itemGenres = Array.isArray(item.genres) ? item.genres : [];
      form.querySelectorAll('.genre-cb').forEach((cb) => {
        presetValues.add(cb.value);
        cb.checked = itemGenres.includes(cb.value);
      });
      const extraGenres = itemGenres.filter((g) => !presetValues.has(g));
      customGenresInput.value = extraGenres.join(', ');

      if (item.file_url) {
        showPreview(item.file_url, 'Cover tersimpan saat ini', item.file_url);
      } else {
        resetPreview();
      }

      formModeBadge.textContent = `MODE EDIT · ID #${item.id}`;
      formHeading.textContent = `Ubah "${item.title}"`;
      submitBtn.textContent = 'Simpan Perubahan';
      fileHelper.textContent =
        'Opsional: pilih file baru jika ingin mengganti cover (dikirim via _method=PATCH).';
      cancelEditBtn.classList.remove('hidden');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Preview file sebelum upload
    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) {
        if (!editingId) resetPreview();
        return;
      }
      if (file.type && file.type.startsWith('image/')) {
        const objectUrl = URL.createObjectURL(file);
        showPreview(
          objectUrl,
          `${file.name} (${(file.size / 1024).toFixed(0)} KB)`
        );
      } else {
        resetPreview();
      }
    });

    cancelEditBtn.addEventListener('click', resetFormMode);

    // [POIN 4 - FILE UPLOAD: Membangun FormData (genres[], file_path, & _method=PATCH)]
    function buildFormData() {
      const formData = new FormData();
      formData.append('title', form.title.value.trim());
      formData.append('type', form.type.value);
      formData.append('status', form.status.value);
      formData.append('rating', form.rating.value);
      formData.append('year', form.year.value);
      formData.append('length', form.length.value);
      formData.append('summary', form.summary.value.trim());

      const genres = [];
      form.querySelectorAll('.genre-cb:checked').forEach((cb) => {
        genres.push(cb.value);
      });
      const customRaw = customGenresInput.value.trim();
      if (customRaw) {
        customRaw
          .split(',')
          .map((g) => g.trim())
          .filter(Boolean)
          .forEach((g) => {
            if (!genres.includes(g)) genres.push(g);
          });
      }
      genres.forEach((genre) => {
        formData.append('genres[]', genre);
      });

      if (fileInput.files && fileInput.files[0]) {
        formData.append('file_path', fileInput.files[0]);
      }

      if (editingId) {
        // Method spoofing Laravel agar multipart/form-data terbaca pada PATCH
        formData.append('_method', 'PATCH');
      }

      return formData;
    }

    // [POIN 3 - INTEGRASI DATA: Tambah Konten (POST) & Ubah Konten (POST + _method=PATCH)]
    // [POIN 4 - FILE UPLOAD: Mengirim FormData ke /api/creator/media]
    // [POIN 5 - LOADING STATE & ERROR: Disable tombol submit, Error Validasi 422 per Field, & 403]
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      hideFormGeneralError();
      hideStudioBanner();
      api.clearFieldErrors(form);

      const isEdit = Boolean(editingId);
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = isEdit ? 'Memperbarui konten...' : 'Menyimpan konten...';

      try {
        const formData = buildFormData();
        const endpoint = isEdit ? `/creator/media/${editingId}` : '/creator/media';
        const result = await api.apiFetch(endpoint, {
          method: 'POST',
          body: formData,
        });

        const saved = result?.data;
        resetFormMode();
        showStudioBanner(
          'success',
          isEdit
            ? `Konten "${saved?.title || ''}" berhasil diperbarui!`
            : `Konten "${saved?.title || ''}" berhasil ditambahkan${saved?.file_url ? ' beserta cover!' : '!'}`,
          true
        );
        await loadCreatorMedia(isEdit ? currentPage : 1);
      } catch (error) {
        if (error.status === 401) {
          return; // Sudah diarahkan ke login oleh handleExpiredSession()
        }
        if (error.status === 422 && error.body?.errors) {
          api.showFieldErrors(form, error.body.errors);
          showFormGeneralError(
            'Validasi gagal (422). Periksa pesan error di setiap kolom yang ditandai.'
          );
        } else if (error.status === 403) {
          showFormGeneralError(
            error.message || 'Akses ditolak (403): kamu bukan creator.'
          );
        } else {
          showFormGeneralError(
            error.message || 'Gagal menyimpan konten. Silakan coba lagi.'
          );
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = editingId ? 'Simpan Perubahan' : 'Simpan Konten';
        if (submitBtn.textContent !== originalText && !editingId) {
          submitBtn.textContent = 'Simpan Konten';
        }
      }
    });

    // [POIN 4 - FILE UPLOAD: Menampilkan Thumbnail Cover & Link URL file_url dari API]
    function renderStudioRow(item) {
      const fallbackPoster = api.createFallbackPoster(item);
      const hasFile = Boolean(item.file_url);
      const imageSrc = hasFile ? item.file_url : fallbackPoster;
      const genres = Array.isArray(item.genres) ? item.genres.join(', ') : '';

      const fileBadge = hasFile
        ? `<a href="${api.escapeHTML(item.file_url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-field px-2.5 py-0.5 text-[11px] font-semibold text-accent hover:underline">Buka URL Cover ↗</a>`
        : `<span class="rounded-full border border-line bg-field px-2.5 py-0.5 text-[11px] text-subtle">Tanpa cover upload</span>`;

      return `
        <article class="flex flex-col gap-4 rounded-2xl border border-line bg-panel p-4 sm:flex-row sm:items-center">
          <img
            src="${api.escapeHTML(imageSrc)}"
            data-fallback="${api.escapeHTML(fallbackPoster)}"
            alt="Cover ${api.escapeHTML(item.title)}"
            loading="lazy"
            class="h-28 w-20 shrink-0 rounded-xl border border-line bg-field object-cover"
          />

          <div class="min-w-0 flex-1 space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="rounded-full bg-chip px-2.5 py-0.5 text-[11px] font-bold text-accent">${api.escapeHTML(item.type)}</span>
              <span class="text-xs text-muted">★ ${Number(item.rating || 0).toFixed(1)} · ${api.escapeHTML(item.year)} · ${api.escapeHTML(item.status)} · ${api.escapeHTML(item.length)}</span>
            </div>
            <h3 class="truncate font-['Space_Grotesk'] text-base font-semibold text-main" title="${api.escapeHTML(item.title)}">
              ${api.escapeHTML(item.title)}
            </h3>
            <p class="clamp-1 text-xs text-sky">${api.escapeHTML(genres || 'Tanpa genre')}</p>
            <div class="pt-0.5">${fileBadge}</div>
          </div>

          <div class="flex shrink-0 gap-2 sm:flex-col">
            <button
              type="button"
              data-edit-id="${item.id}"
              class="rounded-xl border border-line bg-field px-4 py-2 text-xs font-semibold text-main hover:border-accent hover:text-accent"
            >
              Edit
            </button>
            <button
              type="button"
              data-delete-id="${item.id}"
              class="rounded-xl border border-coral/60 bg-field px-4 py-2 text-xs font-semibold text-coral hover:bg-coral hover:text-on-accent disabled:opacity-60"
            >
              Hapus
            </button>
          </div>
        </article>
      `;
    }

    function renderPagination(meta) {
      studioPagination.innerHTML = '';
      if (!meta || meta.last_page <= 1) return;

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.textContent = '← Sebelumnya';
      prevBtn.disabled = meta.current_page <= 1;
      prevBtn.className =
        'rounded-full border border-line bg-panel px-4 py-2 text-xs font-semibold text-main hover:border-accent disabled:cursor-not-allowed disabled:opacity-40';
      prevBtn.addEventListener('click', () => loadCreatorMedia(meta.current_page - 1));

      const info = document.createElement('p');
      info.className = 'text-xs text-muted';
      info.textContent = `Halaman ${meta.current_page} dari ${meta.last_page}`;

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.textContent = 'Berikutnya →';
      nextBtn.disabled = meta.current_page >= meta.last_page;
      nextBtn.className =
        'rounded-full border border-line bg-panel px-4 py-2 text-xs font-semibold text-main hover:border-accent disabled:cursor-not-allowed disabled:opacity-40';
      nextBtn.addEventListener('click', () => loadCreatorMedia(meta.current_page + 1));

      studioPagination.append(prevBtn, info, nextBtn);
    }

    async function loadCreatorMedia(page = 1) {
      currentPage = page;
      setListLoading(true);
      studioCount.textContent = '';

      try {
        const result = await api.apiFetch(`/creator/media?page=${page}`);
        studioItems = Array.isArray(result?.data) ? result.data : [];
        const meta = result?.meta;

        setListLoading(false);
        studioCount.textContent = meta
          ? `Total ${meta.total} konten · Halaman ${meta.current_page} dari ${meta.last_page}`
          : `Total ${studioItems.length} konten`;

        if (studioItems.length === 0) {
          studioList.innerHTML = `
            <div class="rounded-2xl border border-line bg-panel p-8 text-center text-sm text-muted">
              Belum ada konten di katalog. Tambahkan konten pertamamu lewat form di samping.
            </div>
          `;
        } else {
          studioList.innerHTML = studioItems.map(renderStudioRow).join('');
        }
        renderPagination(meta);
      } catch (error) {
        setListLoading(false);
        if (error.status === 401) {
          return; // Ditangani handleExpiredSession()
        }
        if (error.status === 403) {
          showForbiddenState(error.message);
          return;
        }
        studioErrorText.textContent =
          error.message || 'Gagal memuat daftar konten Creator Studio.';
        studioError.classList.remove('hidden');
      }
    }

    // Fallback cover jika gambar gagal dimuat
    studioList.addEventListener(
      'error',
      (event) => {
        const img = event.target;
        if (img.tagName === 'IMG' && img.dataset.fallback && !img.dataset.failed) {
          img.dataset.failed = '1';
          img.src = img.dataset.fallback;
        }
      },
      true
    );

    // [POIN 3 - INTEGRASI DATA: Edit & Hapus Konten (DELETE /api/creator/media/{id} + Konfirmasi)]
    studioList.addEventListener('click', async (event) => {
      const editBtn = event.target.closest('[data-edit-id]');
      if (editBtn) {
        const id = Number(editBtn.dataset.editId);
        const target = studioItems.find((item) => Number(item.id) === id);
        if (target) enterEditMode(target);
        return;
      }

      const deleteBtn = event.target.closest('[data-delete-id]');
      if (!deleteBtn) return;

      const id = Number(deleteBtn.dataset.deleteId);
      const target = studioItems.find((item) => Number(item.id) === id);
      const confirmed = window.confirm(
        `Yakin ingin menghapus "${target?.title || 'konten ini'}"? Tindakan ini tidak bisa dibatalkan.`
      );
      if (!confirmed) return;

      hideStudioBanner();
      const originalText = deleteBtn.textContent;
      deleteBtn.disabled = true;
      deleteBtn.textContent = 'Menghapus...';

      try {
        await api.apiFetch(`/creator/media/${id}`, { method: 'DELETE' });
        if (editingId === id) resetFormMode();
        showStudioBanner(
          'success',
          `Konten "${target?.title || `#${id}`}" berhasil dihapus.`,
          true
        );
        await loadCreatorMedia(currentPage);
      } catch (error) {
        if (error.status === 401) return;
        if (error.status === 403) {
          showStudioBanner(
            'error',
            error.message || 'Akses ditolak (403): kamu tidak punya izin menghapus konten.'
          );
        } else if (error.status === 404) {
          showStudioBanner('info', 'Konten tidak ditemukan, mungkin sudah dihapus sebelumnya.');
          await loadCreatorMedia(currentPage);
        } else {
          showStudioBanner('error', error.message || 'Gagal menghapus konten.');
        }
      } finally {
        deleteBtn.disabled = false;
        deleteBtn.textContent = originalText;
      }
    });

    refreshListBtn.addEventListener('click', () => loadCreatorMedia(currentPage));
    studioRetryBtn.addEventListener('click', () => loadCreatorMedia(currentPage));

    loadCreatorMedia(1);
  });
})();
