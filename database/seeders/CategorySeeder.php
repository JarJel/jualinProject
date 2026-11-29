<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds for Jualin Student Marketplace.
     */
    public function run(): void
    {
        $categories = [
            // ==========================================
            // 1. KATEGORI BARANG FISIK MAHASISWA (Product)
            // ==========================================
            [
                'name' => 'Buku & Diktat Kuliah',
                'listing_type' => 'product',
            ],
            [
                'name' => 'Alat & Perlengkapan Lab',
                'listing_type' => 'product',
            ],
            [
                'name' => 'Elektronik & Gadget Belajar',
                'listing_type' => 'product',
            ],
            [
                'name' => 'Perlengkapan Kost & Kamar',
                'listing_type' => 'product',
            ],
            [
                'name' => 'Alat Tulis & Gambar Teknik',
                'listing_type' => 'product',
            ],
            [
                'name' => 'Aksesoris Komputer & Laptop',
                'listing_type' => 'product',
            ],
            [
                'name' => 'Pakaian & Atribut Kampus',
                'listing_type' => 'product',
            ],
            [
                'name' => 'Peralatan Olahraga Mahasiswa',
                'listing_type' => 'product',
            ],

            // ==========================================
            // 2. KATEGORI JASA & FREELANCE MAHASISWA (Service)
            // ==========================================
            [
                'name' => 'Desain Grafis & Poster',
                'listing_type' => 'service',
            ],
            [
                'name' => 'Jasa Pemrograman & Website',
                'listing_type' => 'service',
            ],
            [
                'name' => 'Bimbingan Belajar & Les Privat',
                'listing_type' => 'service',
            ],
            [
                'name' => 'Jasa Ketik, Format & Terjemahan',
                'listing_type' => 'service',
            ],
            [
                'name' => 'Fotografi & Video Wisuda',
                'listing_type' => 'service',
            ],
            [
                'name' => 'Jasa Olah Data & Statistik',
                'listing_type' => 'service',
            ],
            [
                'name' => 'Servis & Install Laptop/PC',
                'listing_type' => 'service',
            ],
            [
                'name' => 'Jasa Cetak, Print & Jilid',
                'listing_type' => 'service',
            ],
        ];

        foreach ($categories as $cat) {
            Category::updateOrCreate(
                ['slug' => Str::slug($cat['name'])],
                [
                    'name' => $cat['name'],
                    'listing_type' => $cat['listing_type'],
                    'status' => 'active',
                ]
            );
        }
    }
}
