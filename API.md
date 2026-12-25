# Dokumentasi Endpoint API — FlipPlay

Base URL lokal: `http://localhost:8000/api`  
Header standar: `Accept: application/json`  
Header untuk protected route: `Authorization: Bearer <JWT_TOKEN>`

---

## Daftar Endpoint

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Tidak | Public | Mendaftarkan akun pengguna baru (default role: `user`) |
| `POST` | `/api/auth/login` | Tidak | Public | Autentikasi user dan mengembalikan JWT `token` beserta data `user` |
| `GET` | `/api/auth/me` | Ya (Bearer) | `user`, `creator` | Menampilkan profil pengguna yang sedang login |
| `GET` | `/api/me` | Ya (Bearer) | `user`, `creator` | Alias dari `/api/auth/me` |
| `POST` | `/api/auth/logout` | Ya (Bearer) | `user`, `creator` | Mengakhiri sesi dan memasukkan token JWT ke blacklist |
| `GET` | `/api/media` | Tidak | Public | Menampilkan katalog konten FlipPlay (terbaru di atas, paginated 10/halaman, query `?title=` & `?page=`) |
| `GET` | `/api/media/{id}` | Tidak | Public | Menampilkan detail satu konten berdasarkan ID |
| `GET` | `/api/users/{user}/collection` | Ya (Bearer) | `user`, `creator` | Menampilkan daftar konten dalam koleksi milik user |
| `POST` | `/api/users/{user}/collection` | Ya (Bearer) | `user`, `creator` | Menambahkan konten ke koleksi user |
| `DELETE` | `/api/users/{user}/collection/{media}` | Ya (Bearer) | `user`, `creator` | Menghapus konten dari koleksi user |
| `GET` | `/api/creator/media` | Ya (Bearer) | `creator` | Creator Studio: menampilkan daftar semua konten (paginated) |
| `GET` | `/api/creator/media/{id}` | Ya (Bearer) | `creator` | Creator Studio: menampilkan detail satu konten |
| `POST` | `/api/creator/media` | Ya (Bearer) | `creator` | Creator Studio: menambah konten baru + opsional upload cover (`FormData`) |
| `PATCH` (atau `POST` + `_method=PATCH`) | `/api/creator/media/{id}` | Ya (Bearer) | `creator` | Creator Studio: memperbarui data konten & mengganti cover secara opsional |
| `DELETE` | `/api/creator/media/{id}` | Ya (Bearer) | `creator` | Creator Studio: menghapus konten beserta file gambar di storage |

---

## Detail Payload & Respons

### 1. Register — `POST /api/auth/register`

**Request Body (JSON):**
```json
{
  "name": "Citra Kirana",
  "email": "citra@example.com",
  "password": "password123"
}
```
> Field opsional `role` menerima `user` atau `creator` (default: `user`).

**Response `201 Created`:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 3,
    "name": "Citra Kirana",
    "email": "citra@example.com",
    "role": "user"
  }
}
```

### 2. Login — `POST /api/auth/login`

**Request Body (JSON):**
```json
{
  "email": "alwi@example.com",
  "password": "password"
}
```

**Response `200 OK`:**
```json
{
  "message": "Login successfully",
  "user": {
    "id": 1,
    "name": "Alwi",
    "email": "alwi@example.com",
    "role": "creator"
  },
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

### 3. Tambah Konten + Upload Cover — `POST /api/creator/media`

Gunakan `multipart/form-data` (`FormData` di frontend, **jangan** set header `Content-Type` secara manual):

| Field | Tipe | Aturan Validasi |
|---|---|---|
| `title` | string | Wajib, unik, maks 255 karakter |
| `type` | string | Wajib, salah satu dari: `Anime`, `Drama`, `Manga`, `Light Novel` |
| `genres[]` | array of string | Wajib, minimal 1 genre |
| `rating` | numeric | Wajib, rentang `0`–`10` |
| `year` | integer | Wajib, rentang `1900`–`2100` |
| `status` | string | Wajib, salah satu dari: `Tamat`, `Tayang`, `Hiatus` |
| `length` | integer | Wajib, minimal `0` |
| `summary` | string | Opsional |
| `file_path` | file | Opsional, gambar `jpg`/`jpeg`/`png`/`webp`, maks `2048 KB` (2 MB) |

**Response `201 Created`:**
```json
{
  "data": {
    "id": 13,
    "type": "Anime",
    "title": "Jujutsu Kaisen",
    "genres": ["Action", "Fantasy"],
    "rating": 8.7,
    "year": 2020,
    "status": "Tayang",
    "summary": "Yuji Itadori bergabung dengan penyihir jujutsu.",
    "length": 47,
    "file_path": "media/abcd1234.jpg",
    "file_url": "http://localhost:8000/storage/media/abcd1234.jpg"
  }
}
```

### 4. Ubah Konten dengan File — `POST /api/creator/media/{id}` (`_method=PATCH`)

PHP tidak mem-parsing `multipart/form-data` untuk method HTTP `PATCH`. Kirim request sebagai `POST` dengan field tambahan `_method=PATCH` di dalam `FormData`. Jika `file_path` tidak dikirim, file cover lama tetap dipertahankan.

---

## Kode Status Error Umum

| Status | Arti | Contoh Penyebab |
|---|---|---|
| `401 Unauthorized` | Token tidak ada, tidak valid, kedaluwarsa, atau sudah logout | Akses `/api/auth/me` atau `/api/creator/media` tanpa Bearer token |
| `403 Forbidden` | Role pengguna tidak diizinkan | Akun dengan role `user` mengakses `/api/creator/media` |
| `404 Not Found` | Resource tidak ditemukan | ID media atau user tidak ada di database |
| `409 Conflict` | Konflik data | Menambahkan media yang sudah ada di koleksi user |
| `422 Unprocessable Entity` | Validasi input gagal | Field wajib kosong, email duplikat, judul duplikat, atau file bukan gambar / > 2 MB |
