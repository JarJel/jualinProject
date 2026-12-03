<?php

namespace App\Services;

use App\Models\BoostTransaction;
use App\Models\Product;
use App\Models\Role;
use App\Models\SellerAccount;
use App\Models\SellerEntitlement;
use App\Models\SellerPlan;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class QuotaService
{
    /**
     * Aktifkan akun seller paket Starter gratis (kuota default 5 listing) untuk user non-admin.
     */
    public function activateFreeStarter(User $user): ?SellerAccount
    {
        if ($user->roles()->whereIn('name', ['superadmin', 'admin'])->exists()) {
            return null;
        }

        return DB::transaction(function () use ($user) {
            $sellerRole = Role::firstOrCreate(
                ['name' => 'seller'],
                ['description' => 'Penjual Mahasiswa Terverifikasi']
            );
            $user->roles()->syncWithoutDetaching([$sellerRole->id]);

            $starterPlan = SellerPlan::where('slug', 'starter')->first();
            $starterQuota = (int) ($starterPlan?->listing_quota ?? 5);

            /** @var SellerAccount $sellerAccount */
            $sellerAccount = SellerAccount::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'status' => 'active',
                    'listing_quota' => $starterQuota,
                    'total_quota_purchased' => $starterQuota,
                    'activated_at' => now(),
                ]
            );

            if ($sellerAccount->status === 'pending' || (int) $sellerAccount->listing_quota < $starterQuota) {
                $sellerAccount->update([
                    'status' => $sellerAccount->status === 'suspended' ? 'suspended' : 'active',
                    'listing_quota' => max((int) $sellerAccount->listing_quota, $starterQuota),
                    'total_quota_purchased' => max((int) $sellerAccount->total_quota_purchased, $starterQuota),
                    'activated_at' => $sellerAccount->activated_at ?? now(),
                ]);
            }

            if ($starterPlan && !$sellerAccount->entitlements()->exists()) {
                SellerEntitlement::create([
                    'seller_id' => $sellerAccount->id,
                    'seller_plan_id' => $starterPlan->id,
                    'payment_id' => null,
                    'previous_quota' => 0,
                    'granted_quota' => $starterQuota,
                    'purchased_amount' => 0,
                    'granted_at' => now(),
                ]);
            }

            return $sellerAccount->fresh();
        });
    }

    /**
     * Ringkasan kuota listing seller saat ini.
     */
    private function resolveEffectiveQuota(SellerAccount $seller): int
    {
        $quota = (int) $seller->listing_quota;
        if ($quota > 0) {
            return $quota;
        }

        if ($seller->status === 'active') {
            return (int) (SellerPlan::where('slug', 'starter')->value('listing_quota') ?? 5);
        }

        return 0;
    }

    public function getQuotaSummary(SellerAccount $seller): array
    {
        $activeCount = Product::where('seller_id', $seller->user_id)
            ->where('status', 'active')
            ->count();

        $maxQuota = $this->resolveEffectiveQuota($seller);
        $remaining = max(0, $maxQuota - $activeCount);

        $latestEntitlement = $seller->entitlements()
            ->with('plan')
            ->latest('granted_at')
            ->first();

        return [
            'active_count' => $activeCount,
            'listing_quota' => $maxQuota,
            'remaining_quota' => $remaining,
            'is_full' => $activeCount >= $maxQuota,
            'current_plan' => $latestEntitlement?->plan,
        ];
    }

    /**
     * Cek apakah seller masih memiliki slot kuota untuk menerbitkan listing aktif.
     */
    public function canPublish(SellerAccount $seller): bool
    {
        $activeCount = Product::where('seller_id', $seller->user_id)
            ->where('status', 'active')
            ->count();

        return $activeCount < $this->resolveEffectiveQuota($seller);
    }

    /**
     * Hitung biaya upgrade dari selisih harga paket tujuan dan paket tertinggi yang pernah dibeli.
     */
    public function calculateUpgradePrice(SellerAccount $seller, SellerPlan $targetPlan): int
    {
        $highestPaidPlanPrice = (int) $seller->entitlements()
            ->join('seller_plans', 'seller_entitlements.seller_plan_id', '=', 'seller_plans.id')
            ->max('seller_plans.price');

        return max(0, (int) $targetPlan->price - $highestPaidPlanPrice);
    }

    /**
     * Berikan kuota permanen dan bonus boost (jika ada) secara atomik.
     */
    public function grantPlanQuota(
        SellerAccount $seller,
        SellerPlan $plan,
        ?int $paymentId = null,
        ?int $purchasedAmount = null
    ): SellerEntitlement {
        return DB::transaction(function () use ($seller, $plan, $paymentId, $purchasedAmount) {
            /** @var SellerAccount $lockedSeller */
            $lockedSeller = SellerAccount::where('id', $seller->id)->lockForUpdate()->firstOrFail();

            if ($plan->listing_quota <= $lockedSeller->listing_quota) {
                throw new InvalidArgumentException('Paket tujuan harus memiliki kapasitas lebih tinggi dari kuota saat ini.');
            }

            $previousQuota = (int) $lockedSeller->listing_quota;
            $newQuota = (int) $plan->listing_quota;
            $amountPaid = $purchasedAmount ?? $this->calculateUpgradePrice($lockedSeller, $plan);

            $lockedSeller->update([
                'listing_quota' => $newQuota,
                'total_quota_purchased' => max((int) $lockedSeller->total_quota_purchased, $newQuota),
            ]);

            $entitlement = SellerEntitlement::create([
                'seller_id' => $lockedSeller->id,
                'seller_plan_id' => $plan->id,
                'payment_id' => $paymentId,
                'previous_quota' => $previousQuota,
                'granted_quota' => $newQuota,
                'purchased_amount' => $amountPaid,
                'granted_at' => now(),
            ]);

            // Berikan bonus boost satu kali jika paket memilikinya (BR-016, BR-017)
            if ($plan->bonus_boost_quantity > 0) {
                BoostTransaction::create([
                    'seller_id' => $lockedSeller->id,
                    'boost_package_id' => null,
                    'payment_id' => $paymentId,
                    'source_type' => 'plan_bonus',
                    'quantity' => $plan->bonus_boost_quantity,
                    'remaining_quantity' => $plan->bonus_boost_quantity,
                    'duration_days' => max(1, (int) $plan->bonus_boost_duration_days),
                    'status' => 'active',
                    'granted_at' => now(),
                ]);
            }

            return $entitlement;
        });
    }
}
