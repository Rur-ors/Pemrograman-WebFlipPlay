# Checklist rubrik DEMO Modul 6

| Rubrik (hal. 30) | Bobot | Implementasi dan langkah verifikasi |
|---|---:|---|
| Autentikasi frontend | 10% | register.html, login.html; api.js menyimpan token/role, auth/logout dan penghapusan sesi; uji login dan token lama |
| Role dan akses halaman | 10% | menu disembunyikan untuk role user; guard creator.html dan pengecekan /auth/me; backend JWT & role middleware; pesan 403 |
| Integrasi data | 10% | GET /media, GET/POST/PATCH/DELETE /creator/media; tambah, edit, hapus, muat ulang daftar |
| File upload | 10% | FormData pada create dan edit, thumbnail_url untuk gambar dan tautan akses |
| Loading dan error | 10% | loading dan disabled saat request; 422 per field; 401 redirect; 403 dan network error |
| Konfigurasi dan dokumentasi | 10% | config.js, .env.example, README, API_ENDPOINTS.md, Postman Collection |
| Total DEMO | 60% | Codelab dan pemahaman lisan tidak termasuk paket ini |

## Pengujian yang telah dijalankan

- PASS: sintaks JavaScript melalui node --check.
- PASS: tests/api-test.mjs menjalankan apiFetch dengan fetch simulasi: base URL, Bearer header, FormData, JSON, 422, 403, 401 login dan protected, redirect, network error.
- PASS: cek ID dan referensi file HTML; parse kedua collection Postman.
- Ditinjau: kontrak endpoint, FormRequest, Resource, route middleware, dan CORS pada source backend Modul 5.

## Batas pengujian

PHP/MySQL tidak terpasang di lingkungan penyusunan. Percobaan pengujian browser melalui Playwright gagal karena executable Chromium tidak ditemukan. Karena itu belum ada hasil uji Laravel/database nyata, pengujian browser end-to-end, atau runtime Postman. Tidak mengklaim status HTTP dari server asli atau nilai rubrik pasti. Jalankan langkah demo README untuk validasi sebenarnya.

Uji tambahan browser tersedia di tests/frontend-browser-test.cjs dengan respons API simulasi, bukan database. Memerlukan Node 22+, Playwright dan Chromium (mis. instal playwright secara terpisah, npx playwright install chromium). Uji unit: `node tests/api-test.mjs`. Uji browser simulasi: `node tests/frontend-browser-test.cjs` (pastikan port 5173 bebas). Tidak diperlukan untuk menjalankan aplikasi.
