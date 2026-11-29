<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Role;
use App\Models\SellerAccount;
use App\Models\University;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class FajarSellerProductsSeeder extends Seeder
{
    /**
     * Run the database seeds for seller Fajar (umemiya207@gmail.com).
     */
    public function run(): void
    {
        $user = User::where('email', 'umemiya207@gmail.com')->first();

        if (!$user) {
            $this->command->error('User Fajar dengan email umemiya207@gmail.com tidak ditemukan.');
            return;
        }

        // Pastikan role seller terpasang
        $sellerRole = Role::firstOrCreate(['name' => 'seller'], ['description' => 'Penjual Mahasiswa Terverifikasi']);
        if (!$user->roles()->where('role_id', $sellerRole->id)->exists()) {
            $user->roles()->attach($sellerRole->id);
        }

        // Pastikan seller_account active
        SellerAccount::updateOrCreate(
            ['user_id' => $user->id],
            [
                'status' => 'active',
                'activated_at' => now(),
            ]
        );

        // Ambil universitas default (misal ITB atau UI)
        $itb = University::where('slug', 'like', '%itb%')->orWhere('name', 'like', '%Bandung%')->first()
            ?? University::first();

        // Lengkapi profil seller Fajar jika masih kosong
        UserProfile::updateOrCreate(
            ['user_id' => $user->id],
            [
                'university_id' => $user->profile?->university_id ?? ($itb ? $itb->id : 2),
                'student_number' => $user->profile?->student_number ?? '13521045',
                'whatsapp_number' => $user->profile?->whatsapp_number ?? '081234567890',
                'city' => $user->profile?->city ?? 'Bandung',
                'bio' => $user->profile?->bio ?? 'Mahasiswa ITB - Menjual buku referensi teknik, alat praktikum, perlengkapan kost, serta jasa coding & desain poster.',
            ]
        );

        // Map kategori
        $catBook = Category::firstOrCreate(['slug' => 'buku-diktat-kuliah'], ['name' => 'Buku & Diktat Kuliah', 'listing_type' => 'product', 'status' => 'active']);
        $catLab = Category::firstOrCreate(['slug' => 'alat-perlengkapan-lab'], ['name' => 'Alat & Perlengkapan Lab', 'listing_type' => 'product', 'status' => 'active']);
        $catElec = Category::firstOrCreate(['slug' => 'elektronik-gadget-belajar'], ['name' => 'Elektronik & Gadget Belajar', 'listing_type' => 'product', 'status' => 'active']);
        $catKost = Category::firstOrCreate(['slug' => 'perlengkapan-kost-kamar'], ['name' => 'Perlengkapan Kost & Kamar', 'listing_type' => 'product', 'status' => 'active']);
        $catTeknik = Category::firstOrCreate(['slug' => 'alat-tulis-gambar-teknik'], ['name' => 'Alat Tulis & Gambar Teknik', 'listing_type' => 'product', 'status' => 'active']);
        $catAcc = Category::firstOrCreate(['slug' => 'aksesoris-komputer-laptop'], ['name' => 'Aksesoris Komputer & Laptop', 'listing_type' => 'product', 'status' => 'active']);
        $catCloth = Category::firstOrCreate(['slug' => 'pakaian-atribut-kampus'], ['name' => 'Pakaian & Atribut Kampus', 'listing_type' => 'product', 'status' => 'active']);
        $catSport = Category::firstOrCreate(['slug' => 'peralatan-olahraga-mahasiswa'], ['name' => 'Peralatan Olahraga Mahasiswa', 'listing_type' => 'product', 'status' => 'active']);

        $catDesign = Category::firstOrCreate(['slug' => 'desain-grafis-poster'], ['name' => 'Desain Grafis & Poster', 'listing_type' => 'service', 'status' => 'active']);
        $catCode = Category::firstOrCreate(['slug' => 'jasa-pemrograman-website'], ['name' => 'Jasa Pemrograman & Website', 'listing_type' => 'service', 'status' => 'active']);
        $catTutor = Category::firstOrCreate(['slug' => 'bimbingan-belajar-les-privat'], ['name' => 'Bimbingan Belajar & Les Privat', 'listing_type' => 'service', 'status' => 'active']);
        $catType = Category::firstOrCreate(['slug' => 'jasa-ketik-format-terjemahan'], ['name' => 'Jasa Ketik, Format & Terjemahan', 'listing_type' => 'service', 'status' => 'active']);
        $catPhoto = Category::firstOrCreate(['slug' => 'fotografi-video-wisuda'], ['name' => 'Fotografi & Video Wisuda', 'listing_type' => 'service', 'status' => 'active']);
        $catStats = Category::firstOrCreate(['slug' => 'jasa-olah-data-statistik'], ['name' => 'Jasa Olah Data & Statistik', 'listing_type' => 'service', 'status' => 'active']);
        $catServ = Category::firstOrCreate(['slug' => 'servis-install-laptoppc'], ['name' => 'Servis & Install Laptop/PC', 'listing_type' => 'service', 'status' => 'active']);
        $catPrint = Category::firstOrCreate(['slug' => 'jasa-cetak-print-jilid'], ['name' => 'Jasa Cetak, Print & Jilid', 'listing_type' => 'service', 'status' => 'active']);

        // 20 Produk & Jasa Mahasiswa
        $items = [
            // --- 10 BARANG FISIK (PRODUCT) ---
            [
                'name' => 'Kalkulus Purcell Edisi 9 Jilid 1 & 2',
                'category_id' => $catBook->id,
                'listing_type' => 'product',
                'description' => 'Buku wajib mahasiswa baru TPB MIPA dan Teknik. Kondisi 90% mulus, sampul plastik rapi, tanpa coretan pulpen berlebih.',
                'price' => 75000,
                'condition' => 'used',
                'stock' => 1,
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Jas Laboratorium Kimia Putih Ukuran L',
                'category_id' => $catLab->id,
                'listing_type' => 'product',
                'description' => 'Jas lab katun tebal standar universitas, dipakai hanya 1 semester untuk praktikum Kimia Dasar. Bersih, kancing lengkap.',
                'price' => 45000,
                'condition' => 'used',
                'stock' => 1,
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Kalkulator Saintifik Casio fx-991EX ClassWiz Original',
                'category_id' => $catElec->id,
                'listing_type' => 'product',
                'description' => 'Kalkulator scientific andalan mahasiswa teknik. Support matrix, integral, dan solver. Layar bening tanpa dead pixel, baterai baru diganti.',
                'price' => 210000,
                'condition' => 'used',
                'stock' => 1,
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Drawing Pad Huion Inspiroy H640P untuk Tugas Desain',
                'category_id' => $catElec->id,
                'listing_type' => 'product',
                'description' => 'Pen tablet gambar digital untuk bikin ilustrasi atau nugas diagram. Kompatibel Windows/Mac. Lengkap dengan pen tanpa baterai & kabel.',
                'price' => 280000,
                'condition' => 'used',
                'stock' => 1,
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Kipas Angin Meja Mini USB Portable untuk Meja Belajar Kost',
                'category_id' => $catKost->id,
                'listing_type' => 'product',
                'description' => 'Sangat berguna saat belajar malam di kamar kost. Angin kencang 3 level speed, suara hening tidak bising, kabel USB panjang 1.2 meter.',
                'price' => 35000,
                'condition' => 'new',
                'stock' => 3,
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Set Penggaris Segitiga Rotring & Busur Gambar Teknik Arsitektur',
                'category_id' => $catTeknik->id,
                'listing_type' => 'product',
                'description' => 'Satu set perlengkapan gambar teknik presisi tinggi. Kondisi 95% masih jernih dan angka mistar sangat jelas terbaca.',
                'price' => 50000,
                'condition' => 'used',
                'stock' => 1,
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Keyboard Mechanical Royal Kludge RK61 Wireless Bluetooth',
                'category_id' => $catAcc->id,
                'listing_type' => 'product',
                'description' => 'Layout 60% compact enak dibawa ke perpustakaan atau coworking space. Switch Brown tactile halus, RGB menyala sempurna, dus lengkap.',
                'price' => 390000,
                'condition' => 'used',
                'stock' => 1,
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Mouse Wireless Logitech M220 Silent Click',
                'category_id' => $catAcc->id,
                'listing_type' => 'product',
                'description' => 'Tombol silent tidak mengganggu saat nugas di perpus atau kelas. Dongle receiver USB lancar, hemat baterai.',
                'price' => 95000,
                'condition' => 'used',
                'stock' => 1,
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Dispenser Air Minum Galon Bawah Portable Kost',
                'category_id' => $catKost->id,
                'listing_type' => 'product',
                'description' => 'Pompa galon elektrik rechargeable USB. Praktis untuk anak kost tanpa ribet angkat galon air. Sudah termasuk selang silikon food grade.',
                'price' => 38000,
                'condition' => 'new',
                'stock' => 2,
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Raket Badminton Yonex Nanoray Seri Kampus + Cover Bag',
                'category_id' => $catSport->id,
                'listing_type' => 'product',
                'description' => 'Cocok untuk olahraga sore bareng teman seangkatan. Senar tarikan 24 lbs masih kencang, grip handuk baru terpasang.',
                'price' => 125000,
                'condition' => 'used',
                'stock' => 1,
                'location' => 'Bandung, Jawa Barat',
            ],

            // --- 10 JASA & FREELANCE (SERVICE) ---
            [
                'name' => 'Jasa Desain Poster Ilmiah, Seminar & Banner Kegiatan Kampus',
                'category_id' => $catDesign,
                'category_id' => $catDesign->id,
                'listing_type' => 'service',
                'description' => 'Menerima pembuatan desain poster ilmiah lomba PKM, poster seminar nasional, pamflet open recruitment, hingga feed Instagram himpunan.',
                'price' => 45000,
                'pricing_type' => 'starting_from',
                'service_duration' => '1-2 hari kerja',
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Jasa Pembuatan Website Skripsi (Laravel, React & Tailwind)',
                'category_id' => $catCode->id,
                'listing_type' => 'service',
                'description' => 'Bantuan coding aplikasi web untuk tugas akhir / skripsi mahasiswa informatika & sistem informasi. Clean architecture, dokumentasi API, dan bimbingan cara jalaninnya.',
                'price' => 450000,
                'pricing_type' => 'negotiable',
                'service_duration' => '3-7 hari pengerjaan',
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Jasa Pembuatan UI/UX Design Web & Mobile App (Figma Pro)',
                'category_id' => $catDesign->id,
                'listing_type' => 'service',
                'description' => 'Design wireframe, high-fidelity prototype, serta design system siap koding. Bonus clickable interactive prototype untuk presentasi dosen penguji.',
                'price' => 120000,
                'pricing_type' => 'starting_from',
                'service_duration' => '2-4 hari',
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Les Privat Kalkulus 1, 2 & Fisika Dasar Mahasiswa TPB',
                'category_id' => $catTutor->id,
                'listing_type' => 'service',
                'description' => 'Bimbingan 1-on-1 via Google Meet atau tatap muka area kampus ITB Ganesha. Pembahasan latihan soal UTS/UAS tahun-tahun sebelumnya sampai paham konsep.',
                'price' => 60000,
                'pricing_type' => 'fixed',
                'service_duration' => 'per sesi (90 menit)',
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Jasa Rapikan Format Skripsi, Tesis & Makalah Sesuai Pedoman Kampus',
                'category_id' => $catType->id,
                'listing_type' => 'service',
                'description' => 'Merapikan daftar isi otomatis, daftar gambar/tabel, penomoran halaman romawi & arab, margin standar, serta sitasi Mendeley / Zotero (APA, IEEE, Harvard).',
                'price' => 35000,
                'pricing_type' => 'starting_from',
                'service_duration' => '1 hari selesai',
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Jasa Terjemahan Jurnal Internasional Inggris - Indonesia Akurat',
                'category_id' => $catType->id,
                'listing_type' => 'service',
                'description' => 'Penerjemahan jurnal referensi IEEE, Elsevier, Springer dengan tata bahasa akademik yang natural (bukan hasil Google Translate mentah).',
                'price' => 15000,
                'pricing_type' => 'starting_from',
                'service_duration' => 'per halaman jurnal',
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Jasa Olah Data Kuesioner Skripsi SPSS, SmartPLS & Regresi Linier',
                'category_id' => $catStats->id,
                'listing_type' => 'service',
                'description' => 'Membantu uji validitas, reliabilitas, normalitas, multikolinieritas, hingga uji hipotesis (t-test, F-test, R-squared) lengkap dengan interpretasi tabel bab 4.',
                'price' => 150000,
                'pricing_type' => 'negotiable',
                'service_duration' => '2-3 hari kerja',
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Jasa Foto Wisuda Outdoor & Studio Area Kampus Bandung',
                'category_id' => $catPhoto->id,
                'listing_type' => 'service',
                'description' => 'Dokumentasi wisuda bersama keluarga dan sahabat. Menggunakan kamera mirrorless Sony Alpha, termasuk all raw files + 15 foto edit warna cinematic.',
                'price' => 250000,
                'pricing_type' => 'starting_from',
                'service_duration' => 'sesi 2 jam pemotretan',
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Jasa Servis Laptop, Ganti Pasta Thermal & Cleaning Debu Fan',
                'category_id' => $catServ->id,
                'listing_type' => 'service',
                'description' => 'Solusi laptop panas / cepat mati saat render dan kompilasi tugas. Menggunakan thermal paste Arctic MX-4 kualitas tinggi. Bisa COD sekitar kampus.',
                'price' => 50000,
                'pricing_type' => 'fixed',
                'service_duration' => '1-2 jam selesai',
                'location' => 'Bandung, Jawa Barat',
            ],
            [
                'name' => 'Jasa Print Warna, Cetak Laporan & Jilid Skripsi Kilat Antar Kost',
                'category_id' => $catPrint->id,
                'listing_type' => 'service',
                'description' => 'Print tugas makalah atau jilid spiral/hardcover skripsi tanpa perlu antre di tempat fotokopi. File dikirim via WhatsApp, siap diantar ke gerbang kost.',
                'price' => 10000,
                'pricing_type' => 'starting_from',
                'service_duration' => 'Selesai hari yang sama',
                'location' => 'Bandung, Jawa Barat',
            ],
        ];

        $insertedCount = 0;

        foreach ($items as $idx => $item) {
            $baseSlug = Str::slug($item['name']);
            $slug = $baseSlug . '-' . Str::lower(Str::random(6));

            $product = Product::updateOrCreate(
                [
                    'seller_id' => $user->id,
                    'name' => $item['name'],
                ],
                [
                    'category_id' => $item['category_id'],
                    'listing_type' => $item['listing_type'],
                    'slug' => $slug,
                    'description' => $item['description'],
                    'price' => $item['price'],
                    'condition' => $item['condition'] ?? null,
                    'stock' => $item['stock'] ?? 1,
                    'pricing_type' => $item['pricing_type'] ?? null,
                    'service_duration' => $item['service_duration'] ?? null,
                    'location' => $item['location'],
                    'status' => 'active',
                    'published_at' => now()->subMinutes(20 - $idx),
                ]
            );

            $insertedCount++;
        }

        // Bersihkan cache katalog agar 20 produk baru langsung tayang di katalog publik
        Cache::flush();

        $this->command->info("Berhasil menambahkan {$insertedCount} produk dan jasa untuk seller {$user->name} ({$user->email}).");
    }
}
