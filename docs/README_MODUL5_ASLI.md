# FlipPlay — DEMO Modul 5

Laravel 12 | PHP 8.3+ | MySQL | JWT | Postman

**Status:** rekonstruksi berdasarkan ketentuan DEMO Modul 4, riwayat endpoint lama dan PDF Modul 5 halaman 44–45. ZIP Modul 4 asli tidak tersedia. Nama kolom, pivot, dan migration lama tidak dapat dibandingkan dengan source asli. Jangan menimpa folder/database Modul 4. Paket ini menggunakan database baru `flipplay_modul5` agar data lama aman. Untuk kelanjutan source yang identik, diperlukan ZIP asli atau repo Git Modul 4.

## 1. Setup Windows / VS Code / Laragon
1. Ekstrak ZIP. Buka folder `FlipPlay_DEMO_Modul5` (berisi `artisan`) di VS Code.
2. Laragon: Start All. Buka HeidiSQL atau phpMyAdmin. Buat database kosong `flipplay_modul5` (utf8mb4). Jangan gunakan database Modul 4 lama.
3. Terminal PowerShell: cek `php -v` (minimal 8.3), `composer --version`. Aktifkan ekstensi PHP yang dibutuhkan Laravel, terutama pdo_mysql, mbstring, openssl, fileinfo, sodium, dom, xml, curl. Pastikan Composer bisa mengunduh dependensi.
4. Jalankan perintah berikut (jika .env sudah ada, jangan ditimpa):

```powershell
Copy-Item .env.example .env
```

   Edit DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD di .env jika berbeda. Default MySQL Laragon: root, password kosong. Akun creator contoh lokal ditentukan di CREATOR_EMAIL dan CREATOR_PASSWORD. Jika diubah, samakan collection variables Postman. Jangan gunakan password contoh di server publik.
5. Jalankan (boleh gunakan `powershell -ExecutionPolicy Bypass -File .\SETUP.ps1` sebagai alternatif setelah .env benar):

```powershell
composer install
php artisan key:generate
php artisan jwt:secret
php artisan config:clear
php artisan migrate --seed
php artisan storage:link
php artisan route:list --path=api
php artisan serve
```

   JWT package sudah ada di composer.json. Jika ingin melihat config JWT: `php artisan vendor:publish --provider="PHPOpenSourceSaver\JWTAuth\Providers\LaravelServiceProvider"` (opsional, default package memakai env). Jangan generate ulang APP_KEY/JWT_SECRET pada setup yang sudah berjalan. `CACHE_STORE=file`, `JWT_BLACKLIST_ENABLED=true` dan `JWT_BLACKLIST_GRACE_PERIOD=0` diperlukan untuk pengujian logout. Jangan clear cache di antara logout dan tes token lama karena blacklist tersimpan di cache. `storage:link` hanya perlu sekali; jika gagal di Windows, cek izin symlink atau Developer Mode.
6. Buka `http://127.0.0.1:8000/api/media` untuk memeriksa katalog JSON.

## 2. Postman (tidak perlu membuat endpoint satu per satu)
- Import `postman/FlipPlay_Modul5_DEMO.postman_collection.json`. Semua 66 request sudah disiapkan dengan method, URL, headers, body, token, variabel dan assertions.
- Buka folder 01 sampai 06 secara urut. Jalankan request pertama Register dahulu agar email/title unik dibuat otomatis. Login menyimpan token masing-masing akun. Create menyimpan media ID otomatis. Bisa Send satu per satu atau Run collection dengan urutan default, 1 iteration.
- File upload: Postman menyimpan referensi file lokal, bukan isi file dalam JSON. Supaya otomatis, atur Working Directory Postman Desktop ke folder `postman` paket ini. Jika file tidak terdeteksi, buka folder 05 -> Body -> form-data -> pilih kembali file dari `postman/samples` sesuai nama. Folder ini menggunakan thumbnail.png, thumbnail-baru.png dan bukan-gambar.txt. Jangan set Content-Type manual untuk multipart; Postman membuat boundary sendiri. Run setelah file terhubung.
- Untuk PATCH gambar pada PHP, gunakan POST dengan form-data `_method=PATCH` (Laravel method spoofing). Update teks tetap PATCH JSON.
- Setelah run penuh, token sengaja sudah di-logout dan media uji sudah dihapus; mulai ulang dari folder 01 jika ingin mengulang. Data akun user demo tetap ada. Jika hanya ingin mengulang sebagian, perhatikan token dan ID yang aktif.
- Untuk file lebih dari 10 MB, tes tambahan manual: gunakan gambar asli >10 MB di request update thumbnail. Atur php.ini `upload_max_filesize=12M`, `post_max_size=16M`, restart server. Harapkan 422; jika batas PHP lebih kecil, request dapat ditolak lebih awal (413). File teks contoh sudah disediakan untuk tes tipe file 422.

## 3. Pemetaan rubrik halaman 45
| Aspek | Bobot | File utama |
|---|---:|---|
| Autentikasi JWT | 10% | AuthController, User, config/auth.php |
| Middleware dan proteksi | 10% | routes/api.php, bootstrap/app.php |
| RBAC | 10% | CheckRole, CreatorSeeder, migration add_role |
| Creator Studio | 10% | MediaController, routes/api.php, Form Requests |
| File upload | 5% | Store/UpdateMediaRequest, MediaController, MediaResource, migration add_thumbnail_path |
| Postman | 5% | postman/*.json |

Modul 4: CRUD media, filter search, Form Request, API Resource whenLoaded, Eloquent belongsToMany, attach/detach, migration pivot, 409 duplikat, 422 input salah. Endpoint lama yang ditemukan di riwayat dipertahankan. Write media kini hanya creator, koleksi hanya pemilik sendiri. Creator Studio menggunakan media yang sama, tanpa tabel konten duplikat. Pilihan rekonstruksi: tabel `media`, pivot `media_user`, field `title,type,genre,description,release_year,thumbnail_path`; role creator mengelola semua katalog sesuai rancangan DEMO. Public detail menampilkan id/nama pemilik koleksi saja, bukan email/password.

## 4. Batas verifikasi
Sintaks PHP, JSON dan integritas ZIP diperiksa di lingkungan pembuatan. Composer tidak terpasang dan koneksi unduh paket tidak tersedia di lingkungan tersebut; Laravel, MySQL, JWT runtime dan Postman belum dapat dijalankan secara nyata. Status HTTP pada collection adalah hasil yang diharapkan, bukan hasil pengujian aktual. Tidak menyertakan vendor/ atau composer.lock; composer install harus mengunduh dependensi. Tidak menyertakan .env atau JWT secret sungguhan.

Rujukan: PDF Modul 5 halaman 7–37, 44–45; https://packagist.org/packages/php-open-source-saver/jwt-auth (kompatibilitas Laravel 12/PHP 8.3).
