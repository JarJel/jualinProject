<?php

namespace Database\Seeders;

use App\Models\University;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BandungUniversitySeeder extends Seeder
{
    public function run(): void
    {
        $filePath = base_path('LIST UNIVERSITAS.csv');
        if (!file_exists($filePath)) {
            $this->command->error("File LIST UNIVERSITAS.csv tidak ditemukan di {$filePath}");
            return;
        }

        $handle = fopen($filePath, 'r');
        $header = fgetcsv($handle);

        $insertedCount = 0;
        $updatedCount = 0;
        $seenNames = [];

        while (($row = fgetcsv($handle)) !== false) {
            $data = array_combine($header, $row);
            if (!$data) continue;

            $nama = trim($data['nama'] ?? '');
            if (empty($nama)) continue;

            $kota = strtolower(trim($data['kota'] ?? ''));
            $alamat = strtolower(trim($data['alamat'] ?? ''));
            $namaLower = strtolower($nama);

            // Filter ketat: Perguruan tinggi / universitas di Kota Bandung atau Kabupaten Bandung
            $isBandung = str_contains($kota, 'bandung') || 
                         ($kota === 'null' && (str_contains($alamat, 'bandung') || str_contains($namaLower, 'bandung')));

            if (!$isBandung) continue;

            // Normalisasi duplikasi
            $cleanName = preg_replace('/\s+/', ' ', $nama);
            if (isset($seenNames[$cleanName])) continue;
            $seenNames[$cleanName] = true;

            // Generate slug
            $slug = Str::slug($cleanName);

            // Ekstrak domain email kampus jika ada
            $rawEmail = trim($data['email'] ?? '');
            $emailDomains = [];
            if (!empty($rawEmail) && $rawEmail !== 'NULL' && filter_var($rawEmail, FILTER_VALIDATE_EMAIL)) {
                $domain = substr(strrchr($rawEmail, "@"), 1);
                if ($domain) {
                    $emailDomains[] = strtolower($domain);
                }
            }

            // Tambahan domain default jika belum ada atau null
            if (empty($emailDomains)) {
                $cleanAcronym = Str::slug($data['nama singkat'] ?? '');
                if ($cleanAcronym && $cleanAcronym !== 'null') {
                    $emailDomains[] = "{$cleanAcronym}.ac.id";
                }
            }

            $city = trim($data['kota'] ?? '');
            if ($city === 'NULL' || empty($city)) {
                $city = 'Bandung';
            }

            $province = trim($data['provinsi'] ?? '');
            if ($province === 'NULL' || empty($province)) {
                $province = 'Jawa Barat';
            }

            // Update jika ada (misal ITB id 2), atau buat baru
            $existing = University::where('slug', $slug)
                ->orWhere('name', $cleanName)
                ->first();

            if ($existing) {
                $existing->update([
                    'city' => $city,
                    'province' => $province,
                    'status' => 'active',
                ]);
                $updatedCount++;
            } else {
                University::create([
                    'name' => $cleanName,
                    'slug' => $slug,
                    'email_domains' => array_values(array_unique($emailDomains)),
                    'city' => $city,
                    'province' => $province,
                    'status' => 'active',
                ]);
                $insertedCount++;
            }
        }

        fclose($handle);

        $this->command->info("Seeding Universitas Bandung Selesai! Ditambahkan: {$insertedCount}, Diperbarui: {$updatedCount}");
    }
}
