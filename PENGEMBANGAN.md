# Perubahan paket
Paket ini adalah pengembangan dari FlipPlay_DEMO_Modul6_web.zip yang diberikan pengguna sebagai referensi. Backend Laravel, middleware, migration, dan kontrak endpoint dipertahankan dari referensi; bukan hasil pembuatan ulang dari nol. Periksa izin penggunaan dan aturan akademik sebelum penyerahan.

## Perubahan
- frontend/style.css: tema sinematik merah gelap, layout responsif, fokus kontrol, loading indicator, katalog dan form.
- frontend/index.html: hero katalog dan navigasi ke daftar.
- frontend/login.html dan register.html: layout autentikasi dua kolom.
- frontend/creator.html dan app.js: pratinjau cover lokal, penghapusan object URL saat reset, logout selalu membersihkan sesi lokal; tampilkan peringatan bila token tidak dapat dicabut di server.
- frontend/api.js: respons 204 tanpa body diproses sebagai null.
- .env.example: database baru flipplay_modul6 agar tidak bercampur dengan database referensi.
- README.md dan MULAI_LARAGON.md: konfigurasi dan alur demo.
- composer.lock dipertahankan. Vendor tidak dikirim; jalankan composer install.

## Validasi
- Uji unit API dengan fetch simulasi: berhasil.
- Uji browser: dicoba, tidak dapat berjalan karena executable Chromium tidak ditemukan.
- Uji server Laravel/MySQL: belum dilakukan karena PHP/MySQL tidak tersedia di lingkungan penyusunan.
- Nama dan NIM belum diisi, karena belum dikonfirmasi.
