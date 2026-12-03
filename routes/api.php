<?php

use App\Http\Controllers\Api\AdminDashboardController;
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\Auth\PasswordResetController;
use App\Http\Controllers\Api\MonetizationController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\SellerActivationController;
use App\Http\Controllers\Api\VerificationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - Jualin Student Marketplace
|--------------------------------------------------------------------------
*/

// =========================================================================
// 1. PUBLIC ROUTES (Auth & Master Data)
// =========================================================================
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/forgot-password', [PasswordResetController::class, 'forgotPassword']);
    Route::post('/verify-reset-otp', [PasswordResetController::class, 'verifyResetOtp']);
    Route::post('/reset-password', [PasswordResetController::class, 'resetPassword']);
});

// Master publik & Katalog pencarian (Full-text, Multi-Universitas, Kategori, Sorting, Caching)
Route::get('/universities', [VerificationController::class, 'getUniversities']);
Route::get('/categories', [ProductController::class, 'getCategories']);
Route::get('/products', [ProductController::class, 'publicIndex']);
Route::get('/products/by-slug/{slug}', [ProductController::class, 'showBySlug']);
Route::get('/products/{id}', [ProductController::class, 'show']);
Route::post('/products/{id}/track-view', [ProductController::class, 'trackView']);
Route::post('/products/{id}/track-wa-click', [ProductController::class, 'trackWaClick']);
Route::get('/sellers/{id}/storefront', [ProductController::class, 'getSellerStorefront']);
Route::get('/geo/popular', [ProductController::class, 'geoPopular']);
Route::get('/geo/kampus/{slug}', [ProductController::class, 'geoKampus']);
Route::get('/geo/area/{slug}', [ProductController::class, 'geoArea']);

// Visitor tracking publik (deduplikasi harian per device/IP)
Route::post('/track-visit', function (\Illuminate\Http\Request $request) {
    $today = now()->toDateString();
    $ipHash = hash('sha256', ($request->ip() ?? '0.0.0.0') . '|' . substr((string) $request->userAgent(), 0, 200));
    $userId = optional($request->user('sanctum'))->id;

    $visit = \App\Models\SiteVisit::firstOrCreate(
        ['visit_date' => $today, 'ip_hash' => $ipHash],
        ['user_id' => $userId, 'hits' => 1]
    );

    if (!$visit->wasRecentlyCreated) {
        $visit->increment('hits');
        if ($userId && !$visit->user_id) {
            $visit->update(['user_id' => $userId]);
        }
    }

    return response()->json(['status' => 'ok']);
})->middleware('throttle:60,1');

// =========================================================================
// 2. PROTECTED ROUTES (Otentikasi Bearer Token)
// =========================================================================
Route::middleware('auth:sanctum')->group(function () {
    // Auth, OTP Verifikasi & Profil
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/auth/verify-otp', [AuthController::class, 'verifyEmailOtp']);
    Route::post('/auth/resend-otp', [AuthController::class, 'resendEmailOtp']);

    Route::get('/user/profile', [AuthController::class, 'profile']);
    Route::put('/user/profile', [AuthController::class, 'updateProfile']);
    Route::post('/user/change-password', [AuthController::class, 'changePassword']);

    // Campus Verification (FR-011 s.d FR-014)
    Route::prefix('verification')->group(function () {
        Route::get('/status', [VerificationController::class, 'status']);
        Route::post('/submit-ktm', [VerificationController::class, 'submitKtm']);
    });

    // Seller Activation & Payment (FR-015 s.d FR-018)
    Route::prefix('seller/activation')->group(function () {
        Route::get('/status', [SellerActivationController::class, 'getStatus']);
        Route::post('/submit-payment', [SellerActivationController::class, 'submitPayment']);
        Route::post('/review-payment/{id}', [SellerActivationController::class, 'reviewPayment']);
    });

    // Product & Services Management (FR-019 s.d FR-024)
    Route::post('/products/{id}/report', [ProductController::class, 'reportProduct']);
    Route::prefix('seller/products')->group(function () {
        Route::get('/', [ProductController::class, 'getSellerProducts']);
        Route::post('/', [ProductController::class, 'store']);
        Route::get('/{id}', [ProductController::class, 'show']);
        Route::put('/{id}', [ProductController::class, 'update']);
        Route::delete('/{id}', [ProductController::class, 'destroy']);
        Route::post('/{id}/boost', [MonetizationController::class, 'boostProduct']);
    });

    // Seller Quota & Boost Monetization
    Route::prefix('seller')->group(function () {
        Route::post('/activate-free', [MonetizationController::class, 'activateFreeStarter']);
        Route::get('/quota', [MonetizationController::class, 'getQuota']);
        Route::get('/plans', [MonetizationController::class, 'getPlans']);
        Route::get('/entitlements', [MonetizationController::class, 'getEntitlements']);
        Route::get('/boosts', [MonetizationController::class, 'getBoosts']);
        Route::get('/product-boosts', [MonetizationController::class, 'getProductBoosts']);
    });

    Route::get('/boost-packages', [MonetizationController::class, 'getBoostPackages']);

    // Superadmin Moderation & Management (Fase 7: FR-036, FR-037, FR-038)
    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/analytics', [AdminDashboardController::class, 'getAnalytics']);
        Route::get('/listings', [AdminDashboardController::class, 'getListings']);
        Route::post('/listings/{id}/moderate', [AdminDashboardController::class, 'toggleListingStatus']);
        Route::get('/users', [AdminDashboardController::class, 'getUsers']);
        Route::post('/users/{id}/moderate', [AdminDashboardController::class, 'toggleUserStatus']);

        // Community Reports (Laporan Pelanggaran Komunitas)
        Route::get('/reports', [AdminDashboardController::class, 'getReports']);
        Route::post('/reports/{id}/resolve', [AdminDashboardController::class, 'resolveReport']);

        // Verifikasi User Jadi Seller (FR-017 & FR-018 Pembayaran QRIS Rp1.000)
        Route::get('/seller-activations', [AdminDashboardController::class, 'getSellerActivations']);
        Route::post('/seller-activations/{id}/review', [AdminDashboardController::class, 'reviewSellerActivation']);

        // KTM Verification Queue (disiapkan bila dibutuhkan nanti)
        Route::get('/verifications/pending', [VerificationController::class, 'pendingVerifications']);
        Route::post('/verifications/{id}/review', [VerificationController::class, 'reviewVerification']);

        // Kelola Paket Seller
        Route::get('/plans', [AdminDashboardController::class, 'getPlans']);
        Route::post('/plans', [AdminDashboardController::class, 'storePlan']);
        Route::put('/plans/{id}', [AdminDashboardController::class, 'updatePlan']);
        Route::delete('/plans/{id}', [AdminDashboardController::class, 'deletePlan']);

        // Kelola Feedback & Saran Anonim
        Route::get('/feedbacks', [AdminDashboardController::class, 'getFeedbacks']);
        Route::post('/feedbacks/{id}/review', [AdminDashboardController::class, 'reviewFeedback']);
    });
});

// Public Seller Plans untuk halaman aktivasi seller
Route::get('/seller-plans', function () {
    return response()->json([
        'plans' => \App\Models\SellerPlan::where('is_active', true)->orderBy('price')->get(),
    ]);
});

// Public Feedback & Saran Anonim
Route::post('/feedback', function (\Illuminate\Http\Request $request) {
    $validated = $request->validate([
        'category' => ['required', 'in:saran,bug,lainnya'],
        'message' => ['required', 'string', 'min:10', 'max:2000'],
    ]);

    \App\Models\Feedback::create([
        'category' => $validated['category'],
        'message' => $validated['message'],
        'status' => 'unread',
    ]);

    return response()->json([
        'message' => 'Terima kasih! Feedback anonim Anda telah masuk ke tim peninjau Jualin.',
    ], 201);
});
