<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperadminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Pastikan role superadmin dan admin terdaftar
        $superadminRole = Role::firstOrCreate(['name' => 'superadmin'], ['description' => 'Administrator Utama Platform Jualin']);
        $adminRole = Role::firstOrCreate(['name' => 'admin'], ['description' => 'Staff Moderasi & Administrator Jualin']);

        // 2. Buat akun Superadmin default
        $adminEmail = 'superadmin@jualin.id';
        $adminUser = User::updateOrCreate(
            ['email' => $adminEmail],
            [
                'name' => 'Superadmin Jualin',
                'password' => Hash::make('AdminJualin2026!'),
                'email_type' => 'campus',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );

        if (!$adminUser->roles()->where('role_id', $superadminRole->id)->exists()) {
            $adminUser->roles()->attach($superadminRole->id);
        }

        UserProfile::updateOrCreate(
            ['user_id' => $adminUser->id],
            [
                'city' => 'Jakarta Pusat',
                'bio' => 'Akun Administrator Resmi Jualin',
                'whatsapp_number' => '081122334455',
            ]
        );

        $this->command->info("Superadmin akun {$adminEmail} berhasil dibuat/diperbarui dengan password 'AdminJualin2026!'.");
    }
}
