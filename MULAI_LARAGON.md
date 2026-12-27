# Menjalankan FlipPlay Demo Modul 6 di Laragon

## 1. Persiapan
- Extract ZIP ke folder baru, misalnya Downloads/FlipPlay_Modul6 (jangan menimpa referensi).
- Di VS Code, buka folder yang langsung berisi artisan, composer.json, frontend.
- Buka Laragon dan klik Start All. Pastikan MySQL aktif.
- PHP 8.4.23 dan Composer 2.10.1 yang sudah diperlihatkan kompatibel.
- Di terminal VS Code jalankan php -v dan composer -V jika perlu.

## 2. Buat database
Buka Laragon > Database (HeidiSQL), masuk MySQL lokal. Klik kanan koneksi > Create new > Database. Isi nama flipplay_modul6, lalu OK.
Alternatif jalankan SQL:
    CREATE DATABASE IF NOT EXISTS flipplay_modul6 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

## 3. Setup backend (PowerShell)
Jalankan satu per satu di terminal direktori yang memuat artisan:
    Copy-Item .env.example .env
    composer install
    php artisan key:generate
    php artisan jwt:secret
    php artisan config:clear
    php artisan migrate --seed
    php artisan storage:link
    php artisan route:list --path=api

Sebelum migrate, buka .env dan cek DB_DATABASE=flipplay_modul6, DB_HOST=127.0.0.1, DB_PORT=3306, DB_USERNAME=root, DB_PASSWORD= (jika default Laragon tanpa password). Sesuaikan jika server berbeda. Jangan gunakan migrate:fresh. Jangan ulang generate key/secret pada project yang telah dikonfigurasi.

Backend (terminal 1):
    php -d upload_max_filesize=12M -d post_max_size=16M artisan serve --host=127.0.0.1 --port=8000

Buka http://127.0.0.1:8000/api/media ; jika berhasil akan terlihat JSON data katalog.

## 4. Frontend (terminal 2)
    php -S 127.0.0.1:5173 -t frontend

Buka http://127.0.0.1:5173/index.html pada Chrome/Edge. Jangan buka HTML langsung dengan file://. Jangan tutup kedua terminal.

## 5. Akun demo
Lihat README.md untuk email/password user dan creator yang dibuat oleh seeder. Register akun baru menghasilkan role user.

## 6. Checklist
1. Register akun user lalu login.
2. Menu Creator Studio tidak terlihat; akses /creator.html dialihkan.
3. Logout dan login akun creator.
4. Creator Studio tampil. Submit form kosong untuk memeriksa 422 tiap field.
5. Isi judul, tipe, genre dan pilih gambar PNG/JPG. Periksa pratinjau, lalu tambah konten. Buka katalog untuk memastikan data baru tampil. Klik Buka cover.
6. Edit data, lalu coba hapus: uji batal dan konfirmasi.
7. DevTools > Application > Local Storage > hapus token. Klik Muat ulang di Creator Studio; login ulang setelah pesan sesi berakhir.
8. Logout. Uji URL Creator Studio dan endpoint protected melalui Postman.
9. Import postman/FlipPlay_Modul6_DEMO.postman_collection.json dan pilih file sampel lokal saat upload.

## Troubleshooting
- Could not find driver: cek ekstensi pdo_mysql di php.ini PHP aktif (php --ini).
- Connection refused: pastikan MySQL Laragon berjalan dan port sesuai.
- Unknown database: buat flipplay_modul6 terlebih dahulu.
- Failed to fetch: cek kedua terminal, URL config.js, origin frontend di FRONTEND_URLS.
- Cover tidak tampil: cek APP_URL, storage:link, dan file di storage/app/public.
- Port sudah digunakan: hentikan proses sebelumnya atau sesuaikan URL backend dan frontend secara konsisten.
- Upload besar gagal: cek upload_max_filesize dan post_max_size pada konfigurasi PHP aktif.
