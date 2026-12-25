// Halaman utama FlipPlay: menampilkan katalog dari GET /api/media,
// pencarian, filter tipe, pagination, koleksi user (protected), dan cek sesi.
document.addEventListener('DOMContentLoaded', () => {
  const api = window.FlipPlayAPI;

  const flashBanner = document.querySelector('#flash-banner');
  const actionBanner = document.querySelector('#action-banner');
  const searchForm = document.querySelector('#search-form');
  const searchInput = document.querySelector('#search-input');
  const typeFilters = document.querySelector('#type-filters');
  const catalogControls = document.querySelector('#catalog-controls');
  const tabAll = document.querySelector('#tab-all');
  const tabCollection = document.querySelector('#tab-collection');
  const resultInfo = document.querySelector('#result-info');
  const loadingState = document.querySelector('#loading-state');
  const errorState = document.querySelector('#error-state');
  const errorText = document.querySelector('#error-text');
  const retryBtn = document.querySelector('#retry-btn');
  const mediaGrid = document.querySelector('#media-grid');
  const paginationEl = document.querySelector('#pagination');

  let currentPage = 1;
  let searchQuery = '';
  let activeType = 'all';
  let activeTab = 'all'; // 'all' | 'collection'
  let currentItems = [];
  let collectionIds = new Set();

  // Tampilkan flash message jika ada (mis. setelah login berhasil)
  const flash = api.consumeFlash();
  if (flash && flashBanner) {
    api.renderFlashBanner(flashBanner, flash);
  }

  function showActionBanner(type, message) {
    const styles = {
      success: 'border-accent bg-panel text-accent',
      error: 'border-coral bg-panel text-coral',
      info: 'border-sky bg-panel text-sky',
    };
    actionBanner.className = `mt-5 rounded-2xl border px-4 py-3 text-sm font-medium ${styles[type] || styles.info}`;
    actionBanner.textContent = message;
    actionBanner.classList.remove('hidden');
  }

  function hideActionBanner() {
    actionBanner.classList.add('hidden');
    actionBanner.textContent = '';
  }

  // [POIN 5 - LOADING STATE & ERROR: Tampilan Loading & Error di Halaman Utama]
  function setLoading(isLoading) {
    loadingState.classList.toggle('hidden', !isLoading);
    if (isLoading) {
      errorState.classList.add('hidden');
      mediaGrid.innerHTML = '';
      paginationEl.innerHTML = '';
    }
  }

  function showError(message) {
    errorText.textContent = message;
    errorState.classList.remove('hidden');
  }

  function getLengthUnit(type) {
    if (type === 'Manga') return 'ch';
    if (type === 'Light Novel') return 'vol';
    return 'ep';
  }

  // [POIN 3 - INTEGRASI DATA: Render Kartu Konten dari API]
  // [POIN 4 - FILE UPLOAD: Tampilkan Gambar Cover & Link Langsung dari file_url API]
  function renderCard(item) {
    const fallbackPoster = api.createFallbackPoster(item);
    const hasFile = Boolean(item.file_url);
    const imageSrc = hasFile ? item.file_url : fallbackPoster;
    const genres = Array.isArray(item.genres) ? item.genres : [];
    const inCollection = collectionIds.has(Number(item.id));
    const ratingLabel =
      item.rating !== null && item.rating !== undefined
        ? `★ ${Number(item.rating).toFixed(1)}`
        : '★ —';

    const fileLinkHtml = hasFile
      ? `<a href="${api.escapeHTML(item.file_url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-full bg-page/90 px-2.5 py-1 text-[11px] font-semibold text-accent hover:underline">Lihat Cover ↗</a>`
      : '';

    const collectionBtnHtml = inCollection
      ? `<button type="button" data-collection-action="remove" data-media-id="${item.id}" class="mt-auto w-full rounded-xl border border-coral/60 bg-field px-3 py-2 text-xs font-semibold text-coral hover:bg-coral hover:text-on-accent disabled:opacity-60">✓ Hapus dari Koleksi</button>`
      : `<button type="button" data-collection-action="add" data-media-id="${item.id}" class="mt-auto w-full rounded-xl border border-line bg-field px-3 py-2 text-xs font-semibold text-main hover:border-accent hover:text-accent disabled:opacity-60">+ Simpan ke Koleksi</button>`;

    return `
      <article class="flex flex-col overflow-hidden rounded-2xl border border-line bg-panel">
        <div class="relative aspect-[2/3] w-full overflow-hidden bg-field">
          <img
            src="${api.escapeHTML(imageSrc)}"
            data-fallback="${api.escapeHTML(fallbackPoster)}"
            alt="Cover ${api.escapeHTML(item.title)}"
            loading="lazy"
            class="h-full w-full object-cover"
          />
          <div class="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
            <span class="rounded-full bg-page/90 px-2.5 py-1 text-[11px] font-bold text-main">${api.escapeHTML(item.type)}</span>
          </div>
          ${hasFile ? `<div class="absolute bottom-2.5 right-2.5">${fileLinkHtml}</div>` : ''}
        </div>

        <div class="flex flex-1 flex-col gap-2 p-4">
          <h3 class="clamp-2 font-['Space_Grotesk'] text-base font-semibold leading-snug text-main" title="${api.escapeHTML(item.title)}">
            ${api.escapeHTML(item.title)}
          </h3>
          <p class="text-xs text-muted">
            <span class="font-bold text-accent">${ratingLabel}</span>
            · ${api.escapeHTML(item.year)}
            · ${api.escapeHTML(item.status)}
            · ${api.escapeHTML(item.length)} ${getLengthUnit(item.type)}
          </p>
          <p class="clamp-1 text-xs text-sky">${api.escapeHTML(genres.join(', ') || 'Tanpa genre')}</p>
          <p class="clamp-2 text-xs leading-5 text-subtle">${api.escapeHTML(item.summary || 'Sinopsis belum tersedia.')}</p>
          <div class="pt-2">${collectionBtnHtml}</div>
        </div>
      </article>
    `;
  }

  function renderFilteredMedia(meta = null) {
    const filtered =
      activeType === 'all'
        ? currentItems
        : currentItems.filter((item) => item.type === activeType);

    if (activeTab === 'collection') {
      resultInfo.textContent = `Koleksi Saya: ${filtered.length} konten tersimpan.`;
    } else if (meta) {
      const filterNote = activeType !== 'all' ? ` (filter ${activeType}: ${filtered.length})` : '';
      resultInfo.textContent = `Menampilkan halaman ${meta.current_page} dari ${meta.last_page} · Total ${meta.total} konten${filterNote}`;
    } else {
      resultInfo.textContent = `Menampilkan ${filtered.length} konten.`;
    }

    if (filtered.length === 0) {
      mediaGrid.innerHTML = `
        <div class="col-span-full rounded-2xl border border-line bg-panel p-8 text-center text-sm text-muted">
          ${
            activeTab === 'collection'
              ? 'Koleksimu masih kosong. Klik "+ Simpan ke Koleksi" pada konten di katalog.'
              : 'Tidak ada konten yang cocok dengan pencarian atau filter ini.'
          }
        </div>
      `;
      return;
    }

    mediaGrid.innerHTML = filtered.map(renderCard).join('');
  }

  function renderPagination(meta) {
    paginationEl.innerHTML = '';
    if (!meta || meta.last_page <= 1) return;

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.textContent = '← Sebelumnya';
    prevBtn.disabled = meta.current_page <= 1;
    prevBtn.className =
      'rounded-full border border-line bg-panel px-4 py-2 text-xs font-semibold text-main hover:border-accent disabled:cursor-not-allowed disabled:opacity-40';
    prevBtn.addEventListener('click', () => loadMedia(meta.current_page - 1));

    const info = document.createElement('p');
    info.className = 'text-xs text-muted';
    info.textContent = `Halaman ${meta.current_page} dari ${meta.last_page}`;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.textContent = 'Berikutnya →';
    nextBtn.disabled = meta.current_page >= meta.last_page;
    nextBtn.className =
      'rounded-full border border-line bg-panel px-4 py-2 text-xs font-semibold text-main hover:border-accent disabled:cursor-not-allowed disabled:opacity-40';
    nextBtn.addEventListener('click', () => loadMedia(meta.current_page + 1));

    paginationEl.append(prevBtn, info, nextBtn);
  }

  async function syncCollectionIds() {
    const token = api.getToken();
    const user = api.getUser();
    if (!token || !user?.id) {
      collectionIds = new Set();
      return;
    }

    try {
      const result = await api.apiFetch(`/users/${user.id}/collection`, {
        skipAuthRedirect: true,
      });
      const list = result?.data?.media || [];
      collectionIds = new Set(list.map((m) => Number(m.id)));
    } catch {
      collectionIds = new Set();
    }
  }

  // [POIN 3 - INTEGRASI DATA: Ambil Daftar Konten Publik (GET /api/media + Pagination)]
  async function loadMedia(page = 1) {
    activeTab = 'all';
    updateTabStyles();
    catalogControls.classList.remove('hidden');
    currentPage = page;
    setLoading(true);
    resultInfo.textContent = '';

    try {
      const params = new URLSearchParams({ page: String(page) });
      if (searchQuery) {
        params.set('title', searchQuery);
      }

      const [result] = await Promise.all([
        api.apiFetch(`/media?${params.toString()}`, { skipAuthRedirect: true }),
        syncCollectionIds(),
      ]);

      currentItems = Array.isArray(result?.data) ? result.data : [];
      setLoading(false);
      renderFilteredMedia(result?.meta || null);
      renderPagination(result?.meta || null);
    } catch (error) {
      setLoading(false);
      showError(error.message || 'Gagal memuat katalog FlipPlay.');
    }
  }

  async function loadUserCollection() {
    activeTab = 'collection';
    updateTabStyles();
    catalogControls.classList.add('hidden');
    setLoading(true);
    resultInfo.textContent = '';

    const user = api.getUser();
    const userId = user?.id || 1;

    try {
      // Protected endpoint: jika token tidak ada / dihapus / kedaluwarsa,
      // backend membalas 401 dan apiFetch mengarahkan ke halaman login.
      const result = await api.apiFetch(`/users/${userId}/collection`);
      const list = result?.data?.media || [];
      collectionIds = new Set(list.map((m) => Number(m.id)));
      currentItems = list;
      setLoading(false);
      renderFilteredMedia(null);
    } catch (error) {
      setLoading(false);
      if (error.status !== 401) {
        showError(error.message || 'Gagal memuat koleksi pengguna.');
      }
    }
  }

  function updateTabStyles() {
    const activeCls = ['border-accent', 'bg-accent', 'text-on-accent', 'font-bold'];
    const idleCls = ['border-line', 'bg-panel', 'text-main', 'font-semibold'];

    if (activeTab === 'all') {
      tabAll.classList.add(...activeCls);
      tabAll.classList.remove(...idleCls);
      tabCollection.classList.add(...idleCls);
      tabCollection.classList.remove(...activeCls);
    } else {
      tabCollection.classList.add(...activeCls);
      tabCollection.classList.remove(...idleCls);
      tabAll.classList.add(...idleCls);
      tabAll.classList.remove(...activeCls);
    }
  }

  // Fallback poster jika gambar gagal dimuat
  mediaGrid.addEventListener(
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

  // Tambah / hapus koleksi (protected endpoint)
  mediaGrid.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-collection-action]');
    if (!btn) return;

    hideActionBanner();
    const action = btn.dataset.collectionAction;
    const mediaId = Number(btn.dataset.mediaId);
    const user = api.getUser();
    const userId = user?.id || 1;

    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = action === 'add' ? 'Menyimpan...' : 'Menghapus...';

    try {
      if (action === 'add') {
        const res = await api.apiFetch(`/users/${userId}/collection`, {
          method: 'POST',
          body: JSON.stringify({ media_id: mediaId }),
        });
        collectionIds.add(mediaId);
        showActionBanner('success', res?.message || 'Media ditambahkan ke koleksi.');
      } else {
        const res = await api.apiFetch(`/users/${userId}/collection/${mediaId}`, {
          method: 'DELETE',
        });
        collectionIds.delete(mediaId);
        showActionBanner('success', res?.message || 'Media dihapus dari koleksi.');
        if (activeTab === 'collection') {
          currentItems = currentItems.filter((m) => Number(m.id) !== mediaId);
        }
      }
      renderFilteredMedia(null);
    } catch (error) {
      if (error.status === 401) return; // Sudah ditangani handleExpiredSession()
      if (error.status === 403) {
        showActionBanner('error', error.message || 'Akses ditolak (403).');
      } else if (error.status === 409) {
        collectionIds.add(mediaId);
        showActionBanner('info', error.message || 'Media sudah ada di koleksi.');
        renderFilteredMedia(null);
      } else {
        showActionBanner('error', error.message || 'Gagal memperbarui koleksi.');
      }
    } finally {
      btn.disabled = false;
      btn.textContent = originalText;
    }
  });

  // Pencarian judul
  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    searchQuery = searchInput.value.trim();
    loadMedia(1);
  });

  // Filter tipe media
  typeFilters.addEventListener('click', (event) => {
    const btn = event.target.closest('.type-btn');
    if (!btn) return;

    activeType = btn.dataset.type;
    typeFilters.querySelectorAll('.type-btn').forEach((b) => {
      const isSelected = b.dataset.type === activeType;
      b.classList.toggle('border-accent', isSelected);
      b.classList.toggle('bg-accent', isSelected);
      b.classList.toggle('text-on-accent', isSelected);
      b.classList.toggle('font-bold', isSelected);
      b.classList.toggle('border-line', !isSelected);
      b.classList.toggle('bg-panel', !isSelected);
      b.classList.toggle('text-main', !isSelected);
      b.classList.toggle('font-semibold', !isSelected);
    });
    renderFilteredMedia(null);
  });

  tabAll.addEventListener('click', () => {
    hideActionBanner();
    loadMedia(1);
  });

  tabCollection.addEventListener('click', () => {
    hideActionBanner();
    loadUserCollection();
  });

  retryBtn.addEventListener('click', () => {
    if (activeTab === 'collection') {
      loadUserCollection();
    } else {
      loadMedia(currentPage);
    }
  });

  // Tombol Cek Sesi (menguji protected route GET /api/auth/me)
  const checkSessionButtons = [
    document.querySelector('#check-session-btn'),
    document.querySelector('#check-session-btn-mobile'),
  ].filter(Boolean);

  checkSessionButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      hideActionBanner();
      const originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Memeriksa...';

      try {
        const result = await api.apiFetch('/auth/me');
        const activeUser = result.user;
        showActionBanner(
          'success',
          `Sesi aktif terverifikasi: ${activeUser.name} (${activeUser.email}) — Role: ${activeUser.role}`
        );
      } catch (error) {
        if (error.status !== 401) {
          showActionBanner('error', error.message || 'Gagal memeriksa sesi.');
        }
      } finally {
        btn.disabled = false;
        btn.textContent = originalText;
      }
    });
  });

  loadMedia(1);
});
