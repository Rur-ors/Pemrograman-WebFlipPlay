# Penjelasan singkat ke aslab

- **JWT:** `app/Http/Controllers/AuthController.php` register, login, me, logout. `config/auth.php` guard api dengan driver jwt; `app/Models/User.php` implementasi JWTSubject. Login mengembalikan token, logout memasukkan token ke blacklist.
- **Middleware:** `routes/api.php` public route katalog/register/login, protected route `auth:api`. `bootstrap/app.php` alias `role` dan respons JSON. Tidak login = 401.
- **RBAC:** `app/Http/Middleware/CheckRole.php` memeriksa role dari akun. Migration add_role default user, `CreatorSeeder` khusus creator; register tidak menerima role. User mengakses Creator Studio = 403.
- **Creator Studio:** `MediaController.php` index, show, store, update, destroy. Route `/api/creator/media` seluruhnya di grup `role:creator`. CRUD lama tetap menggunakan controller dan data yang sama.
- **Upload:** Form Request memvalidasi gambar dan ukuran 10 MB. Controller menyimpan ke disk public, Resource mengembalikan `thumbnail_url`; update menghapus file lama, delete menghapus file terkait. `storage:link` menyediakan akses publik.
- **Postman:** folder 01–06, token dan ID otomatis, skenario 200/201/401/403/404/409/422; upload perlu memilih file jika referensi lokal tidak terbaca.

**Relasi Modul 4:** `User::collection()` dan `Media::users()` = belongsToMany lewat media_user. `CollectionController` menggunakan attach/detach. `MediaResource` menggunakan whenLoaded.

**Alur demo:** Register (role user) -> login user -> me -> creator ditolak (403) -> login creator -> CRUD -> upload -> buka URL -> logout -> token ditolak (401).
