<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('registration_payments', function (Blueprint $table) {
            $table->string('payment_type', 30)->default('activation')->after('invoice_number');
            $table->string('target_slug', 100)->nullable()->after('payment_type');
        });
    }

    public function down(): void
    {
        Schema::table('registration_payments', function (Blueprint $table) {
            $table->dropColumn(['payment_type', 'target_slug']);
        });
    }
};
