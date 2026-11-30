# Laporan Progres Pengembangan & Deployment Staging — Jualin v1.1

**Tanggal:** 30 November 2026  
**Status Lingkungan:** Staging Aktif (`https://staging.jualinn.my.id`)  
**Cakupan Laporan:** Setup Infrastruktur VM, Deployment Staging, Pembaruan Fitur & UI/UX, serta Kesiapan Menuju Production

---

## 1. Ringkasan Infrastruktur & Deployment Staging

| Komponen | Spesifikasi / Status | Keterangan |
| :--- | :--- | :--- |
| **Server VM** | Ubuntu 26.04.1 LTS (2 vCPU, 4 GB RAM, 30 GB Disk) | Swap file 2 GB aktif (`/swapfile`) |
| **Keamanan & Akses** | User non-root `fajar`, SSH Key, UFW, Tailscale | Port 22 dikunci khusus interface `tailscale0` |
| **Containerization** | Docker Engine + Docker Compose | 3 container terisolasi di `/home/fajar/apps/staging` |
| **Web & App Stack** | Nginx Alpine (`127.0.0.1:8001`) + PHP 8.4-FPM + MySQL 8.0 | Batas memori: `web: 128m`, `app: 384m`, `db: 512m` |
| **Domain & Tunnel** | Cloudflare Tunnel (`cloudflared`, ID: `0120d342-93c8-432a-9175-c06ba11b14a4`) | `https://staging.jualinn.my.id` → `http://127.0.0.1:8001` |
| **Database & Seeder** | `jualin_staging` (MySQL 8.0) | Migrasi & `SuperadminSeeder` (`superadmin@jualin.id`) selesai |
| **Email & OTP** | SMTP Gmail (`smtp.gmail.com:587`, TLS) | Pengiriman OTP verifikasi email aktif di staging |
| **CI Pipeline** | GitHub Actions (`.github/workflows/ci.yml`) | PHP 8.4 (`php artisan test`), `tsc --noEmit`, dan `vite build` hijau |

---

## 2. Fitur & Pembaruan yang Sudah Diterapkan di Staging

### A. Autentikasi, Profil & Verifikasi Mahasiswa
- **Redesign Halaman Login & Register (`Login.tsx`, `Register.tsx`)**: Disesuaikan dengan desain editorial/brutalist (`#F4F4F0` grid background, border `#0B0B0C`, `shadow-[8px_8px_0px_0px_#5E369C]`) serta penambahan ikon toggle tampilkan/sembunyikan password (`Eye` / `EyeOff`).
- **Halaman OTP Terpisah (`OtpVerification.tsx`)**: Verifikasi OTP dipisahkan menjadi halaman mandiri (`/verify-otp`). Setelah verifikasi berhasil, user langsung diarahkan ke halaman katalog (`/`) disertai snackbar notifikasi di pojok kanan atas.
- **Profil 3 Floating Container (`Profile.tsx` & `VerificationStatus.tsx`)**:
  - Container 1 (kiri atas): Ringkasan profil user & status verifikasi.
  - Container 2 (kiri bawah): Menu navigasi (**Pengaturan Profil**, **Verifikasi Mahasiswa**, **Riwayat Pembelian**).
  - Container 3 (kanan): Konten halaman aktif sesuai menu, dengan Verifikasi Mahasiswa (KTM) ditempatkan sebagai fitur pelengkap opsional.
- **Komponen UI Baru (`Footer.tsx`, `SearchableCombobox.tsx`)**: Ekstraksi `Footer` sebagai komponen UI reusable menggunakan logo `/images/jualin.png` dengan container putih, serta penyesuaian gaya dropdown `SearchableCombobox`.

### B. Halaman Aktivasi Seller, Monetisasi & Dashboard Seller
- **Efek Scroll & Navigasi (`SellerLanding.tsx`, `Navbar.tsx`)**: Penerapan `TextParallaxContent` (`framer-motion`), efek fade-in pada tiap section saat scroll, dan smooth scrolling dari navbar.
- **Paket Dinamis & Upgrade (`AdminPlansTab.tsx`, `SellerLanding.tsx`, `SellerPayment.tsx`)**:
  - Penambahan menu **Kelola Paket** di Dashboard Superadmin (`GET/POST/PUT/DELETE /api/admin/plans`) yang otomatis tersinkronisasi ke halaman Aktivasi Seller (`GET /api/seller-plans`) dan halaman pembayaran.
  - Paket yang sudah dimiliki/aktif pada akun seller ditandai dengan nominal **`Rp 0`**, sedangkan paket di atasnya menampilkan nominal selisih upgrade.
  - Tombol kembali pada halaman pembayaran yang diakses dari Dashboard Seller diarahkan kembali ke `/seller/dashboard`.
- **Persetujuan Upgrade & Boost (`AdminDashboardController.php`, `RegistrationPayment.php`)**: Penambahan kolom `payment_type` dan `target_slug` pada `registration_payments`, sehingga saat Superadmin menyetujui pengajuan upgrade atau boost, kuota listing dan bonus boost otomatis diberikan melalui `QuotaService::grantPlanQuota()` dan `BoostService::grantBoost()`.
- **Halaman Tambah Produk Terpisah (`CreateProductPage.tsx`, `ProductController.php`, `QuotaService.php`)**:
  - Form pasang iklan produk/jasa dipindahkan dari modal pop-up menjadi halaman terpisah (`/seller/products/create`) dengan pratinjau hingga 5 foto dan pemilihan foto utama.
  - Penambahan kewajiban mengisi **Nomor WhatsApp** dan **Lokasi Kampus/Kota** di Pengaturan Profil Seller (`?tab=settings`) sebelum seller dapat mengunggah produk, serta redirect otomatis ke tab pengaturan profil setelah submit bukti pembayaran aktivasi.

### C. Dashboard Superadmin
- **Badge Notifikasi Sidebar (`DashboardSidebar.tsx`, `SuperadminDashboard.tsx`)**: Penambahan badge jumlah pengajuan verifikasi seller berstatus `pending` pada menu sidebar **Verifikasi Seller (QRIS)** dan perbaikan pemanggilan data **Platform Analytics**.

---

## 3. Kondisi Akhir & Langkah Berikutnya (Menuju Production)

- **Status Saat Ini**: Lingkungan **Staging (`https://staging.jualinn.my.id`)** sudah aktif, terhubung ke database `jualin_staging`, email OTP berjalan, dan seluruh pembaruan kode telah lulus CI (`php artisan test`, `npx tsc --noEmit`, `vite build`).
- **Langkah Selanjutnya (Belum Dieksekusi)**:
  1. Melakukan pengujian menyeluruh (UAT) pada `https://staging.jualinn.my.id`.
  2. Menduplikasi konfigurasi Docker & `.env` ke `/home/fajar/apps/production` (port `127.0.0.1:8000`, `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://jualinn.my.id`) untuk merilis ke `https://jualinn.my.id`.
  3. *(Opsional)* Menambahkan workflow CD (GitHub Actions + Tailscale) untuk auto-deploy saat push ke branch `main`.
