<?php

namespace App\Services;

use App\Http\Controllers\Api\ProductController;
use App\Models\BoostPackage;
use App\Models\BoostTransaction;
use App\Models\Product;
use App\Models\ProductBoost;
use App\Models\SellerAccount;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class BoostService
{
    /**
     * Total saldo boost aktif yang masih tersedia milik seller.
     */
    public function getAvailableBalance(SellerAccount $seller): int
    {
        return (int) BoostTransaction::where('seller_id', $seller->id)
            ->where('status', 'active')
            ->where('remaining_quantity', '>', 0)
            ->where(function ($q) {
                $q->whereNull('expired_at')->orWhere('expired_at', '>', now());
            })
            ->sum('remaining_quantity');
    }

    /**
     * Tambahkan saldo boost (dari pembelian terpisah atau bonus).
     */
    public function grantBoost(
        SellerAccount $seller,
        BoostPackage $package,
        ?int $paymentId = null,
        string $sourceType = 'purchase'
    ): BoostTransaction {
        return BoostTransaction::create([
            'seller_id' => $seller->id,
            'boost_package_id' => $package->id,
            'payment_id' => $paymentId,
            'source_type' => $sourceType,
            'quantity' => $package->quantity,
            'remaining_quantity' => $package->quantity,
            'duration_days' => $package->duration_days,
            'status' => 'active',
            'granted_at' => now(),
        ]);
    }

    /**
     * Gunakan 1 saldo boost secara atomik untuk mempromosikan listing milik seller.
     */
    public function activateBoostForProduct(SellerAccount $seller, Product $product): ProductBoost
    {
        if ($product->seller_id !== $seller->user_id) {
            throw new InvalidArgumentException('Anda tidak memiliki izin mempromosikan listing ini.');
        }

        if ($product->status !== 'active') {
            throw new InvalidArgumentException('Hanya listing berstatus aktif yang dapat dipromosikan.');
        }

        if ($seller->status !== 'active') {
            throw new InvalidArgumentException('Akun seller Anda tidak aktif atau sedang ditangguhkan.');
        }

        return DB::transaction(function () use ($seller, $product) {
            // Cek apakah produk sedang memiliki boost aktif
            $alreadyBoosted = ProductBoost::where('product_id', $product->id)
                ->where('status', 'active')
                ->where('ends_at', '>', now())
                ->exists();

            if ($alreadyBoosted) {
                throw new InvalidArgumentException('Listing ini sedang dalam masa promosi aktif.');
            }

            // Ambil saldo boost tertua yang masih tersedia dengan row-level lock
            /** @var BoostTransaction|null $transaction */
            $transaction = BoostTransaction::where('seller_id', $seller->id)
                ->where('status', 'active')
                ->where('remaining_quantity', '>', 0)
                ->where(function ($q) {
                    $q->whereNull('expired_at')->orWhere('expired_at', '>', now());
                })
                ->orderBy('granted_at', 'asc')
                ->lockForUpdate()
                ->first();

            if (!$transaction) {
                throw new InvalidArgumentException('Saldo boost Anda habis. Silakan beli paket boost atau upgrade paket.');
            }

            $transaction->remaining_quantity -= 1;
            if ($transaction->remaining_quantity <= 0) {
                $transaction->status = 'exhausted';
            }
            $transaction->save();

            $startsAt = now();
            $endsAt = now()->addDays(max(1, (int) $transaction->duration_days));

            $productBoost = ProductBoost::create([
                'product_id' => $product->id,
                'boost_transaction_id' => $transaction->id,
                'seller_id' => $seller->id,
                'starts_at' => $startsAt,
                'ends_at' => $endsAt,
                'status' => 'active',
            ]);

            ProductController::bumpCatalogCacheVersion();

            return $productBoost;
        });
    }

    /**
     * Akhiri seluruh boost yang sudah melewati masa berakhir.
     */
    public function expireFinishedBoosts(): int
    {
        $updated = ProductBoost::where('status', 'active')
            ->where('ends_at', '<=', now())
            ->update(['status' => 'completed']);

        if ($updated > 0) {
            ProductController::bumpCatalogCacheVersion();
        }

        return $updated;
    }
}
