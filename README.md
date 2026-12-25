# FlipPlay — Web App & REST API (Modul 6)

FlipPlay adalah platform katalog hiburan yang menyatukan **Anime**, **Drama**, **Manga**, dan **Light Novel** dalam satu aplikasi. Proyek ini melanjutkan REST API Laravel dari Modul 5 (autentikasi JWT, otorisasi berbasis role, Creator Studio, file upload, dan CORS) dan menghubungkannya secara penuh dengan frontend JavaScript murni.

---

## Teknologi yang Digunakan

- **Backend**: Laravel 12, PHP 8.2+, SQLite / MySQL, `tymon/jwt-auth` (JWT Authentication), Laravel Storage (`public` disk)
- **Frontend**: HTML5, Tailwind CSS v4, Vanilla JavaScript (`fetch` API terpusat via `apiFetch`, `FormData`, `localStorage`)
- **API Testing**: Postman Collection v2.1 ([postman/FlipPlay-API.postman_collection.json](./postman/FlipPlay-API.postman_collection.json))

---

## Struktur Folder

```text
moduldemo/
├── flipplay-api/                 # Backend Laravel REST API (Modul 4–6)
│   ├── app/Http/Controllers/     # AuthController, MediaController, UserController
│   ├── app/Http/Middleware/      # RoleMiddleware (otorisasi role:creator)
│   ├── app/Http/Requests/        # Validasi form (Register, Login, StoreMedia, AddToCollection)
│   ├── app/Http/Resources/       # MediaResource (dengan file_url), UserResource
│   ├── config/cors.php           # Konfigurasi CORS (env CORS_ALLOWED_ORIGINS)
│   ├── database/seeders/         # DatabaseSeeder (akun demo creator & user + 12 media)
│   ├── routes/api.php            # Definisi public, protected, dan creator routes
│   └── .env.example              # Contoh konfigurasi environment backend
├── src/                          # Frontend FlipPlay (HTML, Tailwind CSS, Vanilla JS)
│   ├── index.html                # Halaman utama: katalog API, cari, filter, koleksi, pagination
│   ├── login.html                # Halaman login JWT + flash message sesi/route guard
│   ├── register.html             # Halaman registrasi akun baru (role default: user)
│   ├── creator-studio.html       # Halaman Creator Studio (route guard, CRUD, upload cover)
│   ├── vibe-grid.html            # Halaman The Vibe Grid
│   ├── main.css & output.css     # Sumber & hasil compile Tailwind CSS v4
│   └── js/
│       ├── config.js             # Konfigurasi terpusat Base URL API (API_BASE_URL)
│       ├── api.js                # Pembungkus terpusat apiFetch, token JWT, handler 401/403/422
│       ├── nav.js                # Penyesuaian menu navbar berdasarkan login & role
│       ├── auth.js               # Logika halaman login & register
│       ├── home.js               # Logika halaman utama (GET media, koleksi, cek sesi)
│       └── creator-studio.js     # Route guard + CRUD + FormData upload & _method=PATCH
├── postman/
│   ├── FlipPlay-API.postman_collection.json  # Postman Collection v2.1 siap import
│   └── collections/                          # Koleksi Postman format YAML (Modul 4 & 5)
├── .env.example                  # Contoh konfigurasi Base URL frontend
├── API.md                        # Dokumentasi lengkap endpoint API & contoh payload
└── README.md                     # Dokumentasi utama proyek
```

---

## Akun Demo (Hasil Seeder)

| Role | Nama | Email | Password | Hak Akses |
|---|---|---|---|---|
| **creator** | Alwi | `alwi@example.com` | `password` | Semua fitur user + menu & halaman **Creator Studio** (tambah, ubah, hapus, upload cover) |
| **user** | Budi | `budi@example.com` | `password` | Katalog, cek sesi, koleksi pribadi (tidak melihat menu Creator Studio, ditolak jika mengakses langsung) |

> Pengguna baru yang mendaftar melalui halaman `/register.html` otomatis mendapatkan role `user`.

---

## Cara Instalasi & Menjalankan

### 1. Menjalankan Backend (`flipplay-api`)

```bash
cd flipplay-api
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan storage:link
php artisan migrate:fresh --seed
php artisan serve
```

Backend berjalan di `http://localhost:8000` (API di `http://localhost:8000/api`).

> **Catatan Windows / SQLite**: Jika menggunakan SQLite (default di `.env.example`), pastikan file `flipplay-api/database/database.sqlite` sudah ada sebelum menjalankan `php artisan migrate:fresh --seed`. Jika menggunakan MySQL, sesuaikan variabel `DB_*` di `flipplay-api/.env`.

### 2. Menjalankan Frontend (`src/`)

Base URL API dikonfigurasi terpusat di [src/js/config.js](./src/js/config.js) (default: `http://localhost:8000/api`, lihat juga [.env.example](./.env.example)).

Pilih salah satu cara untuk menjalankan frontend lewat HTTP server lokal:

- **Opsi A — VS Code Live Server**: Klik kanan `src/index.html` → **Open with Live Server** (mis. `http://127.0.0.1:5500/src/index.html`).
- **Opsi B — PHP built-in server**:
  ```bash
  php -S localhost:5500 -t src
  ```
  Lalu buka `http://localhost:5500/index.html`.
- **Opsi C — Node (`npx serve`)**:
  ```bash
  npx serve src -l 5500
  ```
  Lalu buka `http://localhost:5500/index.html`.

Jika ingin memodifikasi class Tailwind CSS di `src/`, jalankan:

```bash
npm install
npm run build:css
```

---

## Dokumentasi Endpoint API

Base URL default: `http://localhost:8000/api`. Detail lengkap request, response, validasi, dan upload file tersedia di [API.md](./API.md).

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Tidak | Public | Mendaftarkan akun pengguna baru (role default `user`, opsional `creator`) |
| `POST` | `/api/auth/login` | Tidak | Public | Login pengguna dan mengembalikan token JWT serta profil (`user.role`) |
| `GET` | `/api/auth/me` | Ya (Bearer) | `user`, `creator` | Mengambil data profil pengguna yang sedang login |
| `GET` | `/api/me` | Ya (Bearer) | `user`, `creator` | Alias dari `GET /api/auth/me` untuk mengambil profil aktif |
| `POST` | `/api/auth/logout` | Ya (Bearer) | `user`, `creator` | Mengakhiri sesi dan menginvalidasi token JWT di server |
| `GET` | `/api/media` | Tidak | Public | Menampilkan daftar konten FlipPlay (paginated, mendukung `?title=` & `?page=`) |
| `GET` | `/api/media/{id}` | Tidak | Public | Menampilkan detail satu konten berdasarkan ID |
| `GET` | `/api/users/{user}/collection` | Ya (Bearer) | `user`, `creator` | Menampilkan daftar konten dalam koleksi milik pengguna |
| `POST` | `/api/users/{user}/collection` | Ya (Bearer) | `user`, `creator` | Menambahkan konten (`media_id`) ke koleksi pengguna |
| `DELETE` | `/api/users/{user}/collection/{media}` | Ya (Bearer) | `user`, `creator` | Menghapus konten tertentu dari koleksi pengguna |
| `GET` | `/api/creator/media` | Ya (Bearer) | `creator` | Creator Studio: daftar konten untuk dikelola (paginated) |
| `GET` | `/api/creator/media/{id}` | Ya (Bearer) | `creator` | Creator Studio: detail satu konten |
| `POST` | `/api/creator/media` | Ya (Bearer) | `creator` | Creator Studio: menambah konten baru (mendukung upload cover `file_path` via `FormData`) |
| `PATCH` / `POST` (`_method=PATCH`) | `/api/creator/media/{id}` | Ya (Bearer) | `creator` | Creator Studio: mengubah konten (gunakan `POST` + `_method=PATCH` dengan `FormData` saat mengganti file) |
| `DELETE` | `/api/creator/media/{id}` | Ya (Bearer) | `creator` | Creator Studio: menghapus konten beserta file cover dari storage |

---

## Pengujian dengan Postman Collection

1. Buka aplikasi **Postman**.
2. Klik **Import** → pilih file `postman/FlipPlay-API.postman_collection.json`.
3. Pastikan server Laravel berjalan (`php artisan serve`).
4. Collection memiliki variabel `base_url` (`http://localhost:8000/api`) dan `token`.
5. Jalankan request **Auth → Login (Creator)** atau **Login (User)** — test script otomatis menyimpan JWT `token` ke variabel collection sehingga semua protected endpoint bisa langsung diuji.

---

## Ringkasan Fitur & Alur Uji Demo Modul 6

- **Autentikasi Frontend**: Halaman `register.html` dan `login.html`, penyimpanan `token` + `userRole` di `localStorage`, pelampiran otomatis `Authorization: Bearer <token>` di `apiFetch`, serta logout yang memanggil `POST /api/auth/logout` lalu menghapus token.
- **Role & Route Guard**: Menu **Creator Studio** disembunyikan untuk guest dan role `user`; membuka `creator-studio.html` langsung tanpa login atau sebagai `user` otomatis dialihkan ke `login.html` dengan pesan jelas. Respons `403` dari backend ditangani tanpa membuat halaman error/crash.
- **Integrasi Data & File Upload**: Halaman utama memuat data dari `GET /api/media` dengan pagination, pencarian, filter tipe, dan koleksi user. Creator Studio mendukung tambah, ubah (`_method=PATCH`), dan hapus konten lengkap dengan upload gambar cover via `FormData` dan URL gambar langsung dari `file_url`.
- **Loading State & Error Handling**: Indikator loading aktif pada pengambilan data, tombol submit dinonaktifkan saat request berjalan, error validasi `422` tampil per field, dan status `401` (misalnya saat token dihapus lewat DevTools) otomatis mengembalikan pengguna ke halaman login dengan pesan sesi berakhir.
#   F l i p l a y - W e b  
 