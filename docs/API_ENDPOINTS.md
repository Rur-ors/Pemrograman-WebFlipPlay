# Dokumentasi REST API FlipPlay
Base URL: http://127.0.0.1:8000/api. Semua request menggunakan Accept: application/json. Protected endpoint memerlukan Authorization: Bearer <token>. Body JSON menggunakan Content-Type: application/json; multipart FormData tidak menyetel header Content-Type manual.

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | /auth/register | Tidak | Publik | Registrasi akun user, 201 |
| POST | /auth/login | Tidak | Publik | Login dan JWT, 200 |
| GET | /auth/me | JWT | user, creator | Profil akun aktif |
| POST | /auth/logout | JWT | user, creator | Batalkan JWT |
| GET | /media | Tidak | Publik | Katalog, filter search dan type |
| GET | /media/{id} | Tidak | Publik | Detail media |
| POST | /media | JWT | creator | Tambah media (endpoint lama) |
| PATCH/PUT | /media/{id} | JWT | creator | Ubah media (endpoint lama) |
| DELETE | /media/{id} | JWT | creator | Hapus media (endpoint lama) |
| GET | /creator/media | JWT | creator | Daftar studio |
| GET | /creator/media/{id} | JWT | creator | Detail studio |
| POST | /creator/media | JWT | creator | Tambah konten + thumbnail |
| PATCH/PUT | /creator/media/{id} | JWT | creator | Ubah konten; POST + _method=PATCH untuk file |
| DELETE | /creator/media/{id} | JWT | creator | Hapus konten beserta thumbnail |
| GET | /users/{user}/collection | JWT | Pemilik | Daftar koleksi pribadi |
| POST | /users/{user}/collection | JWT | Pemilik | Tambah media ke koleksi |
| DELETE | /users/{user}/collection/{media} | JWT | Pemilik | Hapus media dari koleksi |

## Request dan response

Register: `{"name":"Demo User","email":"baru@example.com","password":"Example123!","password_confirmation":"Example123!"}`. Role user ditentukan database.

Login: `{"email":"creator@flipplay.test","password":"FlipPlayDemo5!2026"}`.
Response auth langsung berisi message, user, token, token_type, expires_in (detik). GET me mengembalikan user.

Media: title (wajib, unik, max 255), type (movie, film, anime, series), genre (wajib, max 100), description (opsional, max 5000), release_year (opsional, integer 1888–2100), thumbnail (opsional, jpg/jpeg/png/webp, max 10 MB). POST dapat JSON tanpa file atau multipart. Update bisa PATCH JSON atau POST multipart dengan field _method=PATCH. Field yang tidak dikirim tidak diubah.

Response media berbentuk {"data": ...}; list berupa array, detail berupa object termasuk id, title, type, genre, description, release_year, thumbnail_path, thumbnail_url, created_at, updated_at. Thumbnail kosong bernilai null; URL non-null dapat dibuka langsung dari browser jika APP_URL dan storage:link benar.

Koleksi: POST body `{"media_id":1}`; duplikat menghasilkan 409.

## Status HTTP
200 berhasil, 201 dibuat, 401 JWT tidak ada/tidak valid/kedaluwarsa atau login salah, 403 akses role/pemilik ditolak, 404 tidak ditemukan, 409 konflik koleksi, 422 validasi gagal (message dan errors per field), 500 kesalahan server.
