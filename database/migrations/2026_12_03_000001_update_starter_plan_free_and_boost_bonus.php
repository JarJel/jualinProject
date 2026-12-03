<?php

use Database\Seeders\SellerPlanSeeder;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('seller_plans')) {
            app(SellerPlanSeeder::class)->run();
        }
    }

    public function down(): void
    {
        // Tidak ada perubahan skema kolom yang perlu di-rollback
    }
};
