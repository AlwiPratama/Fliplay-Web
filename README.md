# FlipPlay

## Catatan Perubahan

### Modul 4 - Laravel REST API: CRUD, Eloquent ORM & Relationship

**Isi perubahan**
- Folder baru `flipplay-api`: project Laravel 12 yang mengubah FlipPlay (Modul 3) menjadi REST API.
- Dua entitas: `Media` dan `User` (pengguna), relasi many-to-many `belongsToMany` lewat pivot table `media_user`.
- Migration `media` dan `media_user` (foreign key dengan `cascadeOnDelete`).
- CRUD standar untuk Media (`index`, `show`, `store`, `update`, `destroy`) dengan status code 200/201/404/422.
- Form Request Validation: judul wajib diisi dan tidak boleh duplikat; POST memakai `required`, PATCH memakai `sometimes`.
- API Resource (`MediaResource`, `UserResource`) dengan `whenLoaded`; eager loading `with('users')`.
- Pencarian judul lewat query `?title=` pada endpoint index.
- Custom action koleksi pengguna: tambah (409 jika duplikat), lihat, dan hapus media dari koleksi.
- Seeder: 2 pengguna dan 12 media dari data Modul 3.
- Semua route ada di `routes/api.php`.

**Langkah menggunakan**
1. Aktifkan MySQL (Laragon/XAMPP), buat database `flipplay`.
2. Di folder `flipplay-api`: salin `.env.example` menjadi `.env` (kalau belum ada), isi `DB_CONNECTION=mysql`, `DB_DATABASE=flipplay`, `DB_USERNAME=root`, `DB_PASSWORD=` (kosong).
3. `composer install`
4. `php artisan key:generate`
5. `php artisan migrate:fresh --seed`
6. `php artisan route:list --path=api` untuk memeriksa route.
7. `php artisan serve`, lalu uji di Postman dengan header `Accept: application/json` (wajib agar error 422/404 berbentuk JSON) dan body JSON untuk POST/PATCH.

| Operasi | Method | Endpoint |
|---|---|---|
| Daftar media (+cari judul) | GET | `/api/media?title=on` |
| Detail media + pengguna | GET | `/api/media/{id}` |
| Tambah media | POST | `/api/media` |
| Ubah media | PATCH | `/api/media/{id}` |
| Hapus media | DELETE | `/api/media/{id}` |
| Lihat koleksi pengguna | GET | `/api/users/{id}/collection` |
| Tambah ke koleksi | POST | `/api/users/{id}/collection` body `{ "media_id": 7 }` |
| Hapus dari koleksi | DELETE | `/api/users/{id}/collection/{media_id}` |

Contoh body POST `/api/media`:
```json
{ "type": "Anime", "title": "Steins;Gate", "genres": ["Sci-Fi", "Drama"], "rating": 9.0, "year": 2011, "status": "Tamat", "summary": "Kisah mesin waktu.", "length": 24 }
```

**Skenario pengujian Postman**
- Berhasil: GET index, GET detail, POST media (201), PATCH media (200), DELETE media (200), tambah ke koleksi (201), lihat koleksi, hapus dari koleksi.
- Gagal: POST dengan `title` kosong atau duplikat (422); tambah media yang sama dua kali ke koleksi (409); `media_id` tidak ada (422); id tidak ditemukan (404).
