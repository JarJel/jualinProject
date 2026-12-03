<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BoostPackage;
use App\Models\Product;
use App\Models\ProductBoost;
use App\Models\SellerAccount;
use App\Models\SellerPlan;
use App\Services\BoostService;
use App\Services\QuotaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use InvalidArgumentException;

class MonetizationController extends Controller
{
    public function __construct(
        private QuotaService $quotaService,
        private BoostService $boostService
    ) {}

    /**
     * Aktifkan paket Starter gratis (kuota 5 listing) untuk user yang belum menjadi seller.
     */
    public function activateFreeStarter(Request $request): JsonResponse
    {
        $user = $request->user();
        $sellerAccount = $this->quotaService->activateFreeStarter($user);

        if (!$sellerAccount) {
            return response()->json([
                'message' => 'Akun administrator tidak dapat diaktifkan sebagai seller.',
            ], 403);
        }

        return response()->json([
            'message' => 'Akun Seller Starter gratis (5 kuota listing) berhasil diaktifkan!',
            'seller_account' => $sellerAccount,
            'user' => $user->fresh()->load(['profile.university', 'roles', 'sellerAccount']),
        ]);
    }

    /**
     * Ringkasan kuota listing dan saldo boost seller saat ini.
     */
    public function getQuota(Request $request): JsonResponse
    {
        $seller = SellerAccount::where('user_id', $request->user()->id)->firstOrFail();

        return response()->json([
            'quota' => $this->quotaService->getQuotaSummary($seller),
            'boost_balance' => $this->boostService->getAvailableBalance($seller),
        ]);
    }

    /**
     * Daftar paket kapasitas seller beserta biaya selisih upgrade.
     */
    public function getPlans(Request $request): JsonResponse
    {
        $seller = SellerAccount::where('user_id', $request->user()->id)->first();
        $plans = SellerPlan::where('is_active', true)->orderBy('price')->get();

        $formatted = $plans->map(function (SellerPlan $plan) use ($seller) {
            $isStarterFallback = $seller
                && $seller->status === 'active'
                && (int) $seller->listing_quota === 0
                && strtolower($plan->slug) === 'starter';

            $isCurrentOrLower = $seller && (
                $isStarterFallback ||
                $plan->listing_quota <= $seller->listing_quota
            );
            $upgradePrice = $isCurrentOrLower
                ? 0
                : ($seller ? $this->quotaService->calculateUpgradePrice($seller, $plan) : $plan->price);

            return [
                'id' => $plan->id,
                'name' => $plan->name,
                'slug' => $plan->slug,
                'price' => $plan->price,
                'listing_quota' => $plan->listing_quota,
                'bonus_boost_quantity' => $plan->bonus_boost_quantity,
                'bonus_boost_duration_days' => $plan->bonus_boost_duration_days,
                'upgrade_price' => $upgradePrice,
                'is_owned_or_lower' => $isCurrentOrLower,
            ];
        });

        return response()->json(['plans' => $formatted]);
    }

    /**
     * Riwayat hak kapasitas permanen seller.
     */
    public function getEntitlements(Request $request): JsonResponse
    {
        $seller = SellerAccount::where('user_id', $request->user()->id)->firstOrFail();
        $entitlements = $seller->entitlements()->with('plan')->latest('granted_at')->get();

        return response()->json(['entitlements' => $entitlements]);
    }

    /**
     * Daftar paket boost publik yang tersedia.
     */
    public function getBoostPackages(): JsonResponse
    {
        $packages = BoostPackage::where('is_active', true)->orderBy('price')->get();

        return response()->json(['packages' => $packages]);
    }

    /**
     * Saldo dan riwayat transaksi boost seller.
     */
    public function getBoosts(Request $request): JsonResponse
    {
        $seller = SellerAccount::where('user_id', $request->user()->id)->firstOrFail();
        $transactions = $seller->boostTransactions()
            ->with('boostPackage')
            ->latest('granted_at')
            ->get();

        return response()->json([
            'balance' => $this->boostService->getAvailableBalance($seller),
            'transactions' => $transactions,
        ]);
    }

    /**
     * Gunakan 1 saldo boost pada listing milik seller.
     */
    public function boostProduct(Request $request, int $id): JsonResponse
    {
        $seller = SellerAccount::where('user_id', $request->user()->id)->firstOrFail();
        $product = Product::findOrFail($id);

        try {
            $productBoost = $this->boostService->activateBoostForProduct($seller, $product);

            return response()->json([
                'message' => 'Listing berhasil dipromosikan!',
                'product_boost' => $productBoost,
                'remaining_balance' => $this->boostService->getAvailableBalance($seller),
            ]);
        } catch (InvalidArgumentException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Daftar promosi aktif dan riwayat promosi listing seller.
     */
    public function getProductBoosts(Request $request): JsonResponse
    {
        $seller = SellerAccount::where('user_id', $request->user()->id)->firstOrFail();
        $boosts = ProductBoost::with('product:id,name,slug,status')
            ->where('seller_id', $seller->id)
            ->latest('starts_at')
            ->get();

        return response()->json(['product_boosts' => $boosts]);
    }
}
