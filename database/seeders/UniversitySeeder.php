<?php

namespace Database\Seeders;

use App\Models\University;
use Illuminate\Database\Seeder;

class UniversitySeeder extends Seeder
{
    public function run(): void
    {
        $universities = [
            [
                'id' => 1,
                'name' => 'Universitas Indonesia',
                'slug' => 'universitas-indonesia',
                'email_domains' => ['ui.ac.id', 'sci.ui.ac.id', 'cs.ui.ac.id'],
                'city' => 'Depok',
                'province' => 'Jawa Barat',
                'status' => 'active',
            ],
            [
                'id' => 2,
                'name' => 'Institut Teknologi Bandung',
                'slug' => 'institut-teknologi-bandung',
                'email_domains' => ['itb.ac.id', 'stei.itb.ac.id', 'mahasiswa.itb.ac.id'],
                'city' => 'Bandung',
                'province' => 'Jawa Barat',
                'status' => 'active',
            ],
            [
                'id' => 3,
                'name' => 'Universitas Gadjah Mada',
                'slug' => 'universitas-gadjah-mada',
                'email_domains' => ['ugm.ac.id', 'mail.ugm.ac.id'],
                'city' => 'Sleman',
                'province' => 'D.I. Yogyakarta',
                'status' => 'active',
            ],
        ];

        foreach ($universities as $item) {
            University::updateOrCreate(['id' => $item['id']], $item);
        }
    }
}
