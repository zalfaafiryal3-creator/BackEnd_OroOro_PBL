# Backend Pasar Oro-Oro Dowo

## Menjalankan
Persyaratan: Node.js 22.13 atau lebih baru dan MySQL 8 atau MariaDB yang
disediakan oleh provider hosted. Setiap anggota menjalankan backend sendiri,
tetapi semua `.env` harus menunjuk ke host dan nama database hosted yang sama.

Jika `.env` belum ada, buat salinan lokal:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Isi `DATABASE_URL` pada `.env` setiap anggota dengan hostname, database, dan
kredensial user aplikasi dari provider. Gunakan akun aplikasi non-root dengan
password yang kuat; URL-encode karakter khusus. Jangan commit atau membagikan
file `.env`. Gunakan nilai `JWT_SECRET` acak minimal 32 karakter yang sama pada
semua backend dan bagikan melalui secret manager. Jangan memakai kredensial
database yang tertanam pada dokumentasi atau Git.

Provider sebaiknya mewajibkan TLS dan membatasi koneksi masuk menggunakan
allowlist IP atau kontrol jaringan yang tersedia. Pertahankan parameter TLS
yang diberikan provider di `DATABASE_URL`. Gunakan kredensial runtime terbatas
pada operasi aplikasi; siapkan kredensial migrasi terpisah untuk satu operator.

Jalankan dari folder backend:

```powershell
npm install
npx prisma generate
npm run db:check
npm run build
npm start
```

Untuk development gunakan `npm run dev`. Buka http://localhost:4000; respons
`{"status":"ok", ...}` menandakan API menyala. `npm run db:check` menguji
koneksi dengan `SELECT 1` tanpa menulis data.

## Database hosted bersama

Prisma membaca `DATABASE_URL`; semua endpoint menggunakan Prisma client bersama
di `src/config/database.ts`. Setiap anggota mengarahkan backend lokalnya ke
database hosted yang sama, sehingga akun, profil, toko, produk, kategori, review,
dan data lainnya dibaca/ditulis pada sumber yang sama. Kredensial tiap anggota
boleh berbeda jika provider mengelola akun per pengguna, tetapi host dan schema
database harus sama.

Pada development, hostname loopback seperti `localhost` hanya diperbolehkan
untuk database lokal pengembangan. Production menolaknya; gunakan endpoint
hostname/domain dari provider. Validasi tetap mewajibkan MySQL, database, user
non-root, dan password pada semua environment.

Admin Next.js pada komputer yang sama dapat memakai
`NEXT_PUBLIC_API_URL=http://localhost:4000`. Untuk frontend dari origin lain,
tambahkan origin tersebut ke `CORS_ORIGIN`. Untuk Flutter, set
`--dart-define=API_BASE_URL=http://<host-backend>:4000`.

### Migrasi database

Jangan jalankan migrasi bersamaan dari semua laptop. Sebelum migrasi, operator
yang ditunjuk harus memastikan backup tersedia, meninjau file SQL, lalu memakai
kredensial migrasi dan menjalankan `npm run db:migrate` satu kali. Script ini
memeriksa koneksi terlebih dahulu. User aplikasi runtime tidak perlu hak DDL.
Jangan menjalankan `prisma migrate dev` terhadap database hosted bersama.

Migration profil menambahkan kolom `phone` dan `status` bila belum ada, dengan
nilai default yang mempertahankan kompatibilitas data lama. Migration SQL dibuat
aman untuk schema yang mungkin sudah memiliki salah satu kolom tersebut dari
perubahan sebelumnya. Jangan menghapus database lokal atau menggabungkan data
salinan laptop secara otomatis; backup dan rekonsiliasi data lama harus
dilakukan terpisah sebelum database hosted dijadikan satu-satunya sumber.

Untuk menguji lintas backend, gunakan staging atau data uji yang disetujui:
daftarkan akun melalui backend A, login melalui B, ubah profil di A dan baca
melalui B, lalu uji data produk dari kedua backend. Jangan lakukan pengujian
tulis pada produksi tanpa persetujuan pemilik.

## Endpoint
| Method | URL | Fungsi |
|---|---|---|
| GET  | /api/store-reviews  | Ambil ulasan toko |
| POST | /api/store-reviews  | Kirim ulasan toko {name, date, text, rating} |
| GET  | /api/market-reviews | Ambil ulasan pasar |
| POST | /api/market-reviews | Kirim ulasan pasar |
| GET  | /api/market-reviews/page?page=1&limit=10 | Ambil ulasan pasar per halaman (maksimal 10), dengan filter dan pencarian opsional |
| GET  | /api/market-reviews/statistics | Statistik semua ulasan pasar publik |
| GET  | /api/markets/:id/reviews | Ambil ulasan pasar per pasar, dengan filter `?filter=all|photo|5|4|1-3` atau `?search=` |
| GET  | /api/markets/:id/reviews/statistics | Statistik ulasan pasar: `total_reviews`, `with_photo`, `star_5`, `star_4`, `star_1_3` |
| GET  | /api/stores/:id/reviews | Ambil ulasan per toko, dengan filter `?filter=all|photo|5|4|1-3`, pencarian, dan pagination |
| GET  | /api/stores/:id/reviews/statistics | Statistik ulasan toko: `total_reviews`, `with_photo`, `star_5`, `star_4`, `star_1_3` |
| POST | /api/stores/:id/reviews | Kirim ulasan untuk toko tertentu |
| GET  | /api/stores/manage | Login admin/penjual; daftar toko bersama. Aksi ubah/hapus tetap dibatasi ke admin atau pemilik |
| GET  | /api/recommendations/stores | Empat toko rekomendasi dari katalog toko dan urutan yang ditentukan |
| GET  | /api/recommendations/products | Maksimal tiga produk rekomendasi berdasarkan rating/aktivitas ulasan toko pemilik |
| GET  | /api/recommendations/featured-products | Produk katalog publik; default `sort=best_selling` |
| GET  | /api/recommendations/featured-products?sort=highest_rating | Produk diurutkan berdasarkan rating toko pemilik |
| GET  | /api/recommendations/featured-products?sort=newest | Produk diurutkan berdasarkan ID terbaru |
| GET  | /api/recommendations/featured-products?sort=lowest_price | Produk diurutkan berdasarkan harga termurah |
| GET  | /api/recommendations/featured-products?sort=highest_price | Produk diurutkan berdasarkan harga termahal |
| POST | /api/bookmarks | Login diperlukan; tambah bookmark dengan body `{ "productId": 1 }` |
| DELETE | /api/bookmarks/:productId | Login diperlukan; hapus bookmark milik pengguna aktif |
| GET | /api/bookmarks | Login diperlukan; daftar bookmark pengguna aktif |
| GET | /api/bookmarks/:productId/status | Login diperlukan; status bookmark dan ketersediaan katalog |
| GET | /api/promotions | Daftar promo publik untuk aplikasi mobile |
| GET | /api/promotions/manage | Login admin/penjual; daftar promo bersama dengan penanda `canManage` |
| POST | /api/promotions | Admin membuat promo; penjual hanya untuk toko miliknya |
| PUT | /api/promotions/:id | Admin memperbarui promo; penjual hanya promo toko miliknya |
| DELETE | /api/promotions/:id | Admin menghapus promo; penjual hanya promo toko miliknya |

## Keamanan dan pengujian
Panduan security, validasi form, error handling, logging, contoh respons, dan checklist PBL ada di [SECURITY-VALIDATION.md](./SECURITY-VALIDATION.md).

Jalankan `npm test` untuk tes backend dan `npm run typecheck` untuk memeriksa tipe TypeScript.
`npm run test:database-config` menguji validasi URL pusat tanpa mengakses database.

Bookmark memakai tabel `Bookmark` dengan unique constraint per pasangan pengguna/produk. Terapkan migrasi yang tersedia dengan `npm run db:migrate` dari satu operator.

Promo admin dan aplikasi mobile memakai tabel `Promotion` yang sama. Ulasan pasar dan toko disimpan pada tabel `Review` (foto di `ReviewPhoto`) di MySQL, sehingga tetap ada setelah server dimulai ulang. Terapkan migrasi yang tersedia dengan `npm run db:migrate` dari satu operator.

Skema produk saat ini belum menyimpan rating/ulasan produk, jumlah penjualan, atau stok. Karena itu API mengirim `rating: null`, `reviewCount: 0`, `salesCount: null`, dan `availabilityStatus: "catalog_listed"` untuk produk yang masih tercantum pada toko publik. Rekomendasi produk memakai rating dan volume ulasan toko pemilik secara eksplisit sebagai fallback; jika belum ada ulasan toko publik, daftar rekomendasi berlabel dikembalikan kosong. `newest` menggunakan ID produk menurun karena produk belum memiliki `createdAt`.

Endpoint toko rekomendasi memakai empat baris toko yang ada dan mengurutkannya sesuai daftar target. Migrasi `20261112143000_normalize_recommended_store_names` menyelaraskan ejaan pada dua baris toko yang sudah ada tanpa mengganti ID atau relasi produknya. Jika target masih tidak ditemukan, endpoint mengembalikan HTTP 409 dan `missingStores`; API tidak membuat toko pengganti.

## Tes tanpa Flutter
curl http://localhost:4000/api/store-reviews
curl -X POST http://localhost:4000/api/store-reviews -H "Content-Type: application/json" -d '{"name":"Budi","text":"Enak sekali!","rating":5}'

Database MySQL ditentukan oleh `DATABASE_URL` pada environment; database yang sama dapat diperiksa melalui phpMyAdmin. Jangan menghapus atau mengosongkan tabel database untuk mereset data tanpa memastikan target dan memiliki backup.

Untuk mengakses API dari komputer lain di jaringan lokal, set `CORS_ORIGIN` ke
origin frontend yang dipakai (contoh `http://192.168.1.20:3000`), izinkan port
4000 melalui firewall komputer backend, dan gunakan alamat IP komputer backend
di konfigurasi frontend/mobile. `localhost` hanya menunjuk ke komputer yang
sedang menjalankan aplikasi tersebut.
