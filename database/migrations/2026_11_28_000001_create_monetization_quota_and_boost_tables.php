<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Master paket kapasitas seller
        Schema::create('seller_plans', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->unsignedBigInteger('price');
            $table->unsignedInteger('listing_quota');
            $table->unsignedInteger('bonus_boost_quantity')->default(0);
            $table->unsignedInteger('bonus_boost_duration_days')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 2. Master paket promosi (boost)
        Schema::create('boost_packages', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->unsignedBigInteger('price');
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('duration_days');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 3. Riwayat pemberian hak kapasitas permanen
        Schema::create('seller_entitlements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seller_id')->constrained('seller_accounts')->cascadeOnDelete();
            $table->foreignId('seller_plan_id')->constrained('seller_plans')->restrictOnDelete();
            $table->unsignedBigInteger('payment_id')->nullable();
            $table->unsignedInteger('previous_quota')->default(0);
            $table->unsignedInteger('granted_quota');
            $table->unsignedBigInteger('purchased_amount')->default(0);
            $table->timestamp('granted_at')->useCurrent();
            $table->timestamps();

            $table->index(['seller_id', 'granted_at']);
        });

        // 4. Saldo, sumber, pembelian, dan penggunaan boost
        Schema::create('boost_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seller_id')->constrained('seller_accounts')->cascadeOnDelete();
            $table->foreignId('boost_package_id')->nullable()->constrained('boost_packages')->nullOnDelete();
            $table->unsignedBigInteger('payment_id')->nullable();
            $table->enum('source_type', ['purchase', 'plan_bonus']);
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('remaining_quantity');
            $table->unsignedInteger('duration_days')->default(7);
            $table->enum('status', ['active', 'exhausted', 'expired', 'refunded'])->default('active');
            $table->timestamp('granted_at')->useCurrent();
            $table->timestamp('expired_at')->nullable();
            $table->timestamps();

            $table->index(['seller_id', 'status']);
        });

        // 6. Periode promosi aktual untuk listing
        Schema::create('product_boosts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('boost_transaction_id')->constrained('boost_transactions')->cascadeOnDelete();
            $table->foreignId('seller_id')->constrained('seller_accounts')->cascadeOnDelete();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->enum('status', ['scheduled', 'active', 'completed', 'cancelled'])->default('active');
            $table->text('cancel_reason')->nullable();
            $table->timestamps();

            $table->index(['product_id', 'status', 'ends_at']);
            $table->index(['seller_id', 'status']);
        });

        // 7. Penambahan kolom kapasitas pada seller_accounts
        Schema::table('seller_accounts', function (Blueprint $table) {
            $table->unsignedInteger('listing_quota')->default(0)->after('status');
            $table->unsignedInteger('total_quota_purchased')->default(0)->after('listing_quota');
        });

        // Backfill seller yang sudah aktif agar langsung mendapatkan kuota Starter (10 listing)
        DB::table('seller_accounts')
            ->where('status', 'active')
            ->where('listing_quota', 0)
            ->update([
                'listing_quota' => 10,
                'total_quota_purchased' => 10,
            ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('seller_accounts', function (Blueprint $table) {
            $table->dropColumn(['listing_quota', 'total_quota_purchased']);
        });

        Schema::dropIfExists('product_boosts');
        Schema::dropIfExists('boost_transactions');
        Schema::dropIfExists('seller_entitlements');
        Schema::dropIfExists('boost_packages');
        Schema::dropIfExists('seller_plans');
    }
};
