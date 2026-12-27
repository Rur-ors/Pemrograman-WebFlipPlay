# FlipPlay — DEMO Praktikum Web Modul 6

Pengembangan berdasarkan ZIP Demo Modul 6 yang diberikan sebagai referensi. Backend dan kontrak API berasal dari referensi tersebut; perubahan frontend dan perbaikan pada paket ini dicatat di PENGEMBANGAN.md. Pastikan izin penggunaan proyek referensi dan ketentuan kelas sebelum menyerahkan tugas. Backend Laravel, JWT, migration, data media, endpoint dan koleksi Postman sebelumnya dipertahankan. Frontend baru menggunakan HTML, CSS dan JavaScript murni (tanpa framework dan tanpa npm). Ruang lingkup: DEMO halaman 28–29 dan enam aspek rubrik halaman 30, bukan Codelab Perpustakaan.

## 1. Menjalankan backend (Windows, VS Code / Laragon)

1. Ekstrak ZIP ke folder baru. Buka folder yang berisi `artisan` di VS Code.
2. Jalankan MySQL dari Laragon. Buat database baru `flipplay_modul6` melalui HeidiSQL/phpMyAdmin. Jangan gunakan database teman Anda.
3. Gunakan PHP **8.4.1 atau lebih baru** (versi minimum aktual dari dependensi terkunci pada ZIP Modul 5). Aktifkan ekstensi pdo_mysql, mbstring, openssl, fileinfo, sodium, dom, xml, curl. Periksa dengan `php -v`.
4. Terminal PowerShell (hanya untuk setup pertama):

```powershell
Copy-Item .env.example .env
```

Jika sudah punya .env Modul 5, salin file lokal Anda ke folder baru, sesuaikan DB dan tambahkan FRONTEND_URLS, DEMO_USER_EMAIL, DEMO_USER_PASSWORD dari .env.example. Jangan timpa key/secret yang telah terisi. Atur DB_USERNAME dan DB_PASSWORD sesuai MySQL Anda.

```powershell
composer install
php artisan key:generate
php artisan jwt:secret
php artisan config:clear
php artisan migrate --seed
php artisan storage:link
php artisan route:list --path=api
php -d upload_max_filesize=12M -d post_max_size=16M artisan serve --host=127.0.0.1 --port=8000
```

- composer.lock disertakan; folder vendor sengaja tidak disertakan agar Composer memasang dependensi sesuai lingkungan Windows Anda. Composer install wajib dilakukan. Perintah generate key/secret hanya ketika belum terisi. Migration tidak menghapus data; **jangan** gunakan migrate:fresh pada database lama.
- Jika symlink public/storage sudah ada dan berfungsi, tidak perlu membuat ulang. Jika gagal di Windows, aktifkan Developer Mode atau jalankan terminal dengan izin symlink.
- Cek katalog API: http://127.0.0.1:8000/api/media .
- Jika PHP server tidak mewarisi upload limit, atur upload_max_filesize=12M dan post_max_size=16M dalam php.ini aktif (`php --ini`), kemudian restart server.

## 2. Menjalankan frontend

Buka terminal VS Code kedua (backend tetap berjalan):

```powershell
php -S 127.0.0.1:5173 -t frontend
```

Buka http://127.0.0.1:5173/index.html . Jangan membuka file lewat file://.
Alternatif: VS Code Live Server pada folder frontend (port 5500). Tidak perlu npm install.

Base URL di `frontend/config.js`. CORS Laravel di `config/cors.php`, berasal dari FRONTEND_URLS dalam .env. Gunakan origin konsisten (127.0.0.1 atau localhost) agar localStorage tetap sama.

## 3. Akun demo lokal

Dibuat melalui seeder setelah migrate --seed dengan konfigurasi .env.example.

| Role | Email | Password |
|---|---|---|
| user | user@flipplay.test | FlipPlayUser6!2026 |
| creator | creator@flipplay.test | FlipPlayDemo5!2026 |

Jika akun user sudah ada, seeder tidak mereset password. Akun creator mengikuti konfigurasi .env. Registrasi baru selalu role user, bukan creator. Jangan gunakan akun/password contoh di production.

## 4. Alur demonstrasi (halaman 29)

1. Klik Register, isi nama, email unik, password minimal 8 karakter dan konfirmasi; login menggunakan akun baru.
2. Katalog menampilkan data dari GET /api/media. Buka DevTools > Application > Local Storage untuk melihat token, userRole, userName.
3. Menu Creator Studio tidak terlihat untuk user. Coba buka langsung http://127.0.0.1:5173/creator.html; halaman dialihkan ke login dengan pesan akses ditolak.
4. Logout dari user dan login dengan akun creator. Klik Creator Studio.
5. Tekan Tambah konten tanpa mengisi field. API mengirim 422, error tampil di bawah judul, tipe, dan genre. Isi judul unik, tipe, genre, tahun opsional, deskripsi, dan pilih gambar (contoh `postman/samples/thumbnail.png`).
6. Klik Tambah konten. Request POST FormData, daftar studio diperbarui segera. Klik Katalog untuk melihat data baru dari database. Klik Buka cover untuk melihat thumbnail_url API.
7. Kembali ke Creator Studio, pilih Edit, ubah judul/cover, Simpan perubahan. Update memakai POST multipart dengan _method=PATCH. Klik Hapus lalu konfirmasi; batal tidak mengirim request.
8. Di Creator Studio hapus key token di DevTools (biarkan halaman terbuka). Klik Muat ulang atau submit form. Backend mengirim 401; frontend menghapus sesi, mengalihkan login dan menampilkan pesan sesi berakhir.
9. Login ulang sebagai creator. Logout; endpoint POST /api/auth/logout membatalkan token. Coba URL Creator Studio lagi (route guard). Untuk membuktikan 401 backend, jalankan tes token lama pada Postman.
10. Coba 403 backend dengan token user pada GET /api/creator/media melalui Postman. Jangan mengandalkan role di localStorage sebagai keamanan; server tetap memeriksa JWT dan role.

## 5. Dokumentasi dan Postman

- [Daftar endpoint API](docs/API_ENDPOINTS.md): Method, Endpoint, Auth, Role, deskripsi dan contoh payload.
- Import `postman/FlipPlay_Modul6_DEMO.postman_collection.json` untuk alur demo lengkap. Jalankan urut dari atas. Token dan media ID disimpan otomatis. Pada request upload, pilih file di `postman/samples` jika path lokal belum terhubung.
- Koleksi lengkap Modul 5 (66 request) tetap tersedia. Lihat `docs/README_MODUL5_ASLI.md` untuk rincian pengujian lama.
- [Checklist rubrik](docs/CHECKLIST_DEMO.md).

## 6. Struktur perubahan

- `frontend/index.html`: katalog publik; `login.html`, `register.html`: auth; `creator.html`: studio.
- `frontend/api.js`: apiFetch, JWT, penanganan 401; `config.js`: base URL; `app.js`: UI, loading, validasi, route guard, CRUD.
- `config/cors.php`: origin dari environment. `database/seeders/DemoUserSeeder.php`: akun user lokal.
- Controller, model, middleware, migration, resource dan routes/api.php tetap menggunakan implementasi Modul 5.

Deployment Railway/Vercel tidak tercantum pada syarat Demo atau bobot rubrik halaman 28–30, sehingga paket ini ditujukan untuk demo lokal. Jika ingin deploy, set APP_ENV=production, APP_DEBUG=false, APP_URL ke alamat HTTPS backend, database production, JWT_SECRET, APP_KEY, LOG_CHANNEL=stderr dan origin frontend yang tepat. Atur penyimpanan persisten, storage:link, serta ubah config.js ke URL backend production. Jangan commit .env atau kredensial contoh ke repo publik. 

## 7. Status pemeriksaan

Pengujian unit apiFetch dengan respons simulasi, pemeriksaan sintaks JS, HTML dan JSON berhasil. PHP/MySQL tidak tersedia di lingkungan penyusunan. Percobaan uji browser gagal karena executable Chromium tidak tersedia, sehingga uji server nyata dan browser end-to-end belum dapat dijalankan. Ikuti checklist demo untuk memverifikasi hasil pada komputer praktikum.
