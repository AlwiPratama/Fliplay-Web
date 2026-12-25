<div align="center">

# 🎬 FlipPlay — Web App & REST API

**Platform katalog hiburan yang menyatukan Anime, Drama, Manga, dan Light Novel dalam satu aplikasi.**  
Terintegrasi penuh antara Frontend JavaScript murni dan Backend Laravel REST API dengan JWT Authentication, Role-Based Access Control (RBAC), Creator Studio, dan File Upload.

![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?style=flat-square&logo=laravel&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8.2%2B-777BB4?style=flat-square&logo=php&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)

[Fitur Utama](#-fitur-utama) · [Akun Demo](#-akun-demo) · [Cara Menjalankan](#-cara-instalasi--menjalankan) · [Endpoint API](#-dokumentasi-endpoint-api) · [Postman](#-pengujian-dengan-postman)

</div>

---

## ✨ Fitur Utama

- **Autentikasi JWT di Frontend**: Halaman `register.html` & `login.html`, penyimpanan `token` & `userRole` di `localStorage`, pelampiran otomatis header `Authorization: Bearer <token>` via `apiFetch`, serta logout ke server (`POST /api/auth/logout`).
- **Role-Based UI & Route Guard**: Menu **Creator Studio** disembunyikan untuk guest dan role `user`. Akses langsung ke `creator-studio.html` tanpa hak akses dialihkan ke `login.html` dengan pesan jelas, dan respons `403 Forbidden` dari backend ditampilkan rapi tanpa crash.
- **Integrasi CRUD Penuh**: Katalog publik (`GET /api/media`) dengan pencarian, filter tipe, pagination, koleksi pribadi user, serta manajemen konten (tambah, ubah, hapus) di Creator Studio.
- **File Upload (`FormData`)**: Upload dan pembaruan cover media (`.jpg`, `.jpeg`, `.png`, `.webp`, maks 2 MB) menggunakan `FormData` (+ method spoofing `_method=PATCH`) serta tampilan langsung dari `file_url` API.
- **Loading State & Penanganan Error**: Indikator loading pada setiap fetch, tombol submit nonaktif selama request berjalan (*anti double-submit*), error validasi `422` tampil **per field**, dan deteksi otomatis `401` (token kedaluwarsa/dihapus) kembali ke halaman login.

---

## 🛠️ Teknologi yang Digunakan

| Lapisan | Teknologi |
|---|---|
| **Backend** | Laravel 12, PHP 8.2+, SQLite / MySQL, `tymon/jwt-auth`, Laravel Storage (`public` disk), CORS |
| **Frontend** | HTML5, Tailwind CSS v4, Vanilla JavaScript (`apiFetch`, `FormData`, `localStorage`) |
| **Dokumentasi & Testing** | Postman Collection v2.1 ([FlipPlay-API.postman_collection.json](./postman/FlipPlay-API.postman_collection.json)), [API.md](./API.md) |

---

## 📁 Struktur Folder

```text
Fliplay-Web/
├── flipplay-api/                              # Backend Laravel REST API
│   ├── app/Http/Controllers/                  # AuthController, MediaController, UserController
│   ├── app/Http/Middleware/                   # RoleMiddleware (otorisasi role:creator)
│   ├── app/Http/Requests/                     # Validasi form (Register, Login, StoreMedia, AddToCollection)
│   ├── app/Http/Resources/                    # MediaResource (dengan file_url), UserResource
│   ├── config/cors.php                        # Konfigurasi CORS (CORS_ALLOWED_ORIGINS)
│   ├── database/seeders/DatabaseSeeder.php    # Seeder akun demo (creator & user) + 12 media awal
│   ├── routes/api.php                         # Public, Protected, dan Creator Studio routes
│   └── .env.example                           # Contoh konfigurasi environment backend
├── src/                                       # Frontend FlipPlay (HTML, Tailwind CSS, Vanilla JS)
│   ├── index.html                             # Halaman utama: katalog API, cari, filter, koleksi, pagination
│   ├── login.html                             # Halaman login JWT + banner pesan sesi / route guard
│   ├── register.html                          # Halaman registrasi akun baru (role default: user)
│   ├── creator-studio.html                    # Halaman Creator Studio (route guard, CRUD, upload cover)
│   ├── vibe-grid.html                         # Halaman The Vibe Grid
│   ├── main.css & output.css                  # Sumber & hasil build Tailwind CSS v4
│   └── js/
│       ├── config.js                          # Konfigurasi terpusat Base URL API (API_BASE_URL)
│       ├── api.js                             # Fungsi terpusat apiFetch, token JWT, handler 401/403/422
│       ├── nav.js                             # Penyesuaian menu navbar berdasarkan login & role
│       ├── auth.js                            # Logika halaman login & register
│       ├── home.js                            # Logika halaman utama (GET media, koleksi, cek sesi)
│       └── creator-studio.js                  # Route guard, CRUD, FormData upload & _method=PATCH
├── postman/
│   └── FlipPlay-API.postman_collection.json   # Postman Collection v2.1 siap import
├── .env.example                               # Contoh konfigurasi Base URL frontend
├── API.md                                     # Dokumentasi detail payload & status kode API
└── README.md                                  # Dokumentasi utama proyek
```

---

## 👤 Akun Demo

Akun berikut otomatis tersedia setelah menjalankan `php artisan migrate:fresh --seed`:

| Role | Nama | Email | Password | Hak Akses |
|---|---|---|---|---|
| **`creator`** | Alwi | `alwi@example.com` | `password` | Semua fitur user + menu & halaman **Creator Studio** (tambah, ubah, hapus, upload cover) |
| **`user`** | Budi | `budi@example.com` | `password` | Katalog, cek sesi, koleksi pribadi (menu Creator Studio disembunyikan, akses langsung dialihkan) |

> **Catatan:** Akun baru yang didaftarkan lewat halaman `/register.html` otomatis mendapatkan role `user`.

---

## 🚀 Cara Instalasi & Menjalankan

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

> **Catatan SQLite / MySQL:** Secara default `.env.example` memakai SQLite (`flipplay-api/database/database.sqlite`). Jika memakai MySQL, sesuaikan variabel `DB_*` di `flipplay-api/.env` sebelum migrasi.

### 2. Menjalankan Frontend (`src/`)

Base URL API dikonfigurasi terpusat di [src/js/config.js](./src/js/config.js) (`http://localhost:8000/api`, lihat [.env.example](./.env.example)).

Jalankan frontend lewat salah satu cara berikut:

- **Opsi A — PHP Built-in Server**
  ```bash
  php -S localhost:5500 -t src
  ```
  Buka `http://localhost:5500/index.html`

- **Opsi B — VS Code Live Server**  
  Klik kanan `src/index.html` → **Open with Live Server** (mengikuti port Live Server di `.vscode/settings.json`).

- **Opsi C — Node (`npx serve`)**
  ```bash
  npx serve src -l 5500
  ```
  Buka `http://localhost:5500/index.html`

*(Opsional)* Jika mengubah utility class Tailwind CSS di `src/`:

```bash
npm install
npm run build:css
```

---

## 📡 Dokumentasi Endpoint API

Base URL default: `http://localhost:8000/api`.  
Untuk contoh JSON request/response, aturan upload file, dan daftar kode error lengkap, lihat [API.md](./API.md).

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Tidak | Public | Mendaftarkan akun pengguna baru (role default `user`, opsional `creator`) |
| `POST` | `/api/auth/login` | Tidak | Public | Login pengguna dan mengembalikan token JWT beserta data `user` |
| `GET` | `/api/auth/me` | Ya (Bearer) | `user`, `creator` | Menampilkan profil pengguna yang sedang login |
| `GET` | `/api/me` | Ya (Bearer) | `user`, `creator` | Alias dari `GET /api/auth/me` |
| `POST` | `/api/auth/logout` | Ya (Bearer) | `user`, `creator` | Mengakhiri sesi dan menginvalidasi token JWT di server |
| `GET` | `/api/media` | Tidak | Public | Menampilkan daftar konten FlipPlay (paginated, `?title=` & `?page=`) |
| `GET` | `/api/media/{id}` | Tidak | Public | Menampilkan detail satu konten berdasarkan ID |
| `GET` | `/api/users/{user}/collection` | Ya (Bearer) | `user`, `creator` | Menampilkan daftar konten di koleksi milik pengguna |
| `POST` | `/api/users/{user}/collection` | Ya (Bearer) | `user`, `creator` | Menambahkan konten (`media_id`) ke koleksi pengguna |
| `DELETE` | `/api/users/{user}/collection/{media}` | Ya (Bearer) | `user`, `creator` | Menghapus konten tertentu dari koleksi pengguna |
| `GET` | `/api/creator/media` | Ya (Bearer) | `creator` | Creator Studio: daftar konten untuk dikelola (paginated) |
| `GET` | `/api/creator/media/{id}` | Ya (Bearer) | `creator` | Creator Studio: detail satu konten |
| `POST` | `/api/creator/media` | Ya (Bearer) | `creator` | Creator Studio: menambah konten baru + upload cover `file_path` (`FormData`) |
| `PATCH` / `POST` (`_method=PATCH`) | `/api/creator/media/{id}` | Ya (Bearer) | `creator` | Creator Studio: mengubah konten (gunakan `POST` + `_method=PATCH` saat upload file) |
| `DELETE` | `/api/creator/media/{id}` | Ya (Bearer) | `creator` | Creator Studio: menghapus konten beserta file cover dari storage |

---

## 🧪 Pengujian dengan Postman

1. Buka **Postman** → klik **Import**.
2. Pilih file [postman/FlipPlay-API.postman_collection.json](./postman/FlipPlay-API.postman_collection.json).
3. Pastikan backend Laravel berjalan (`php artisan serve`).
4. Jalankan **1. Auth → Login Creator (Auto-save Token)** atau **Login User Biasa** — script otomatis mengisi variabel `{{token}}` dan `{{user_id}}` sehingga semua protected endpoint siap diuji langsung.

---

## 👨‍💻 Author

**Muhammad Alwi Pratama** — `202410370110266`  
Praktikum Pemrograman Web — Laboratorium Informatika, Universitas Muhammadiyah Malang
