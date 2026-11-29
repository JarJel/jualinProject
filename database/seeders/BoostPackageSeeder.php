<?php

namespace Database\Seeders;

use App\Models\BoostPackage;
use Illuminate\Database\Seeder;

class BoostPackageSeeder extends Seeder
{
    public function run(): void
    {
        $packages = [
            [
                'name' => 'Boost Basic',
                'slug' => 'boost-basic',
                'price' => 2000,
                'quantity' => 1,
                'duration_days' => 3,
                'is_active' => true,
            ],
            [
                'name' => 'Boost Plus',
                'slug' => 'boost-plus',
                'price' => 5000,
                'quantity' => 1,
                'duration_days' => 7,
                'is_active' => true,
            ],
            [
                'name' => 'Boost Bundle',
                'slug' => 'boost-bundle',
                'price' => 10000,
                'quantity' => 3,
                'duration_days' => 7,
                'is_active' => true,
            ],
        ];

        foreach ($packages as $pkg) {
            BoostPackage::updateOrCreate(
                ['slug' => $pkg['slug']],
                $pkg
            );
        }
    }
}
