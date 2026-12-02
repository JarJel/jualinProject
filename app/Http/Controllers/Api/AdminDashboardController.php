<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\RegistrationPayment;
use App\Models\Role;
use App\Models\SiteVisit;
use App\Models\University;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    /**
     * 1. Platform Audit & Analytics (FR-038)
     * Rekapitulasi metrik platform: pengguna, kampus, omset aktivasi Rp1.000, volume produk.
     */
    public function getAnalytics(Request $request): JsonResponse
    {
        $totalUsers = User::count();
        $totalStudents = User::whereHas('roles', fn ($q) => $q->where('name', 'student'))->count();
        $totalSellers = User::whereHas('roles', fn ($q) => $q->where('name', 'seller'))->count();
        $totalSuspendedUsers = User::where('status', 'suspended')->count();

        // Total transaksi aktivasi seller (omset Rp 1.000)
        $approvedPayments = RegistrationPayment::where('payment_status', 'approved');
        $totalActivationRevenue = $approvedPayments->sum('amount');
        $totalApprovedPaymentsCount = $approvedPayments->count();

        $pendingPaymentsCount = RegistrationPayment::where('payment_status', 'pending')->count();

        // Volume produk & jasa
        $totalProducts = Product::count();
        $activeProducts = Product::where('status', 'active')->count();
        $suspendedProducts = Product::where('status', 'suspended')->count();
        $soldProducts = Product::where('status', 'sold')->count();

        $physicalProductsCount = Product::where('listing_type', 'product')->count();
        $servicesCount = Product::where('listing_type', 'service')->count();

        // Statistik pengunjung website
        $today = now()->toDateString();
        $todayVisitors = SiteVisit::where('visit_date', $today)->count();
        $todayHits = (int) SiteVisit::where('visit_date', $today)->sum('hits');
        $monthlyVisitors = SiteVisit::whereYear('visit_date', now()->year)
            ->whereMonth('visit_date', now()->month)
            ->count();
        $totalVisitors = SiteVisit::count();

        // Distribusi Pengguna Per Universitas
        $universityDistribution = University::withCount(['userProfiles as students_count' => function ($q) {
            $q->whereHas('user');
        }])
        ->orderByDesc('students_count')
        ->take(8)
        ->get(['id', 'name', 'slug', 'city']);

        // Pertumbuhan pengguna 7 hari terakhir
        $recentDays = collect(range(6, 0))->map(function ($daysAgo) {
            $date = now()->subDays($daysAgo)->format('Y-m-d');
            $count = User::whereDate('created_at', $date)->count();
            return [
                'date' => $date,
                'label' => now()->subDays($daysAgo)->format('d M'),
                'count' => $count,
            ];
        });

        return response()->json([
            'metrics' => [
                'total_users' => $totalUsers,
                'total_students' => $totalStudents,
                'total_sellers' => $totalSellers,
                'total_suspended_users' => $totalSuspendedUsers,
                'total_revenue' => (float) $totalActivationRevenue,
                'total_approved_payments' => $totalApprovedPaymentsCount,
                'total_pending_payments' => $pendingPaymentsCount,
                'total_products' => $totalProducts,
                'active_products' => $activeProducts,
                'suspended_products' => $suspendedProducts,
                'sold_products' => $soldProducts,
                'physical_products_count' => $physicalProductsCount,
                'services_count' => $servicesCount,
                'today_visitors' => $todayVisitors,
                'today_hits' => $todayHits,
                'monthly_visitors' => $monthlyVisitors,
                'total_visitors' => $totalVisitors,
            ],
            'university_distribution' => $universityDistribution,
            'recent_user_growth' => $recentDays,
        ]);
    }

    /**
     * 2. Content & Listing Moderation (FR-036)
     * Mengambil seluruh listing di sistem dengan filter status, search, dan pagination.
     */
    public function getListings(Request $request): JsonResponse
    {
        $search = $request->query('q');
        $status = $request->query('status'); // 'all', 'active', 'suspended', 'sold'
        $listingType = $request->query('listing_type'); // 'product', 'service'
        $perPage = min((int) $request->query('per_page', 15), 50);

        $query = Product::with([
            'category',
            'images',
            'seller.profile.university',
        ]);

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhereHas('seller', fn ($sq) => $sq->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
            });
        }

        if (!empty($status) && $status !== 'all') {
            $query->where('status', $status);
        }

        if (!empty($listingType) && in_array($listingType, ['product', 'service'])) {
            $query->where('listing_type', $listingType);
        }

        $listings = $query->latest()->paginate($perPage);

        return response()->json($listings);
    }

    /**
     * Moderasi: Takedown / Suspend atau Pulihkan Iklan Produk
     */
    public function toggleListingStatus(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'action' => ['required', 'in:suspend,restore,delete'],
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        /** @var User $admin */
        $admin = $request->user();
        $product = Product::withTrashed()->findOrFail($id);
        $action = $request->input('action');
        $reason = $request->input('reason', 'Iklan melanggar pedoman komunitas Jualin.');

        if ($action === 'suspend') {
            $product->update(['status' => 'suspended']);
            $message = 'Iklan berhasil di-takedown (ditangguhkan).';
        } elseif ($action === 'restore') {
            $product->update(['status' => 'active']);
            $message = 'Iklan berhasil dipulihkan ke status aktif.';
        } elseif ($action === 'delete') {
            $product->delete();
            $message = 'Iklan berhasil dihapus permanen oleh admin.';
        }

        // Catat ke moderation logs jika tabel tersedia
        try {
            DB::table('moderation_logs')->insert([
                'admin_id' => $admin->id,
                'target_type' => 'Product',
                'target_id' => $product->id,
                'action' => $action . '_product',
                'reason' => $reason,
                'created_at' => now(),
            ]);
        } catch (\Throwable $e) {
            // Lanjutkan jika log table optional
        }

        // Invalidasi cache katalog publik
        Cache::flush();

        return response()->json([
            'message' => $message,
            'product' => $product->fresh(['category', 'seller']),
        ]);
    }

    /**
     * 3. User Management (FR-037)
     * Mengambil daftar akun terdaftar, filter universitas, role, dan pembekuan (suspend) akun.
     */
    public function getUsers(Request $request): JsonResponse
    {
        $search = $request->query('q');
        $role = $request->query('role'); // 'all', 'student', 'seller', 'superadmin'
        $universityId = $request->query('university_id');
        $status = $request->query('status'); // 'active', 'suspended', 'all'
        $perPage = min((int) $request->query('per_page', 15), 50);

        $query = User::with(['profile.university', 'roles', 'sellerAccount'])
            ->withCount('products');

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if (!empty($role) && $role !== 'all') {
            $query->whereHas('roles', fn ($rq) => $rq->where('name', $role));
        }

        if (!empty($universityId)) {
            if (is_numeric($universityId)) {
                $query->whereHas('profile', fn ($pq) => $pq->where('university_id', (int) $universityId));
            } else {
                $query->whereHas('profile.university', fn ($uq) => $uq->where('name', 'like', "%{$universityId}%"));
            }
        }

        if (!empty($status) && $status !== 'all') {
            $query->where('status', $status);
        }

        $users = $query->latest()->paginate($perPage);

        return response()->json($users);
    }

    /**
     * Moderasi User: Bekukan (Suspend) atau Aktifkan Akun
     */
    public function toggleUserStatus(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'action' => ['required', 'in:suspend,activate'],
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        /** @var User $admin */
        $admin = $request->user();
        $targetUser = User::findOrFail($id);

        if ($targetUser->id === $admin->id) {
            return response()->json([
                'message' => 'Anda tidak dapat menangguhkan akun Anda sendiri.',
            ], 400);
        }

        $action = $request->input('action');
        $newStatus = ($action === 'suspend') ? 'suspended' : 'active';
        $reason = $request->input('reason', 'Tindakan pencegahan keamanan atau pelanggaran aturan komunitas.');

        $targetUser->update(['status' => $newStatus]);

        // Jika disuspend, cabut seluruh token login aktif pengguna tersebut
        if ($newStatus === 'suspended') {
            $targetUser->tokens()->delete();
        }

        try {
            DB::table('moderation_logs')->insert([
                'admin_id' => $admin->id,
                'target_type' => 'User',
                'target_id' => $targetUser->id,
                'action' => $action . '_user',
                'reason' => $reason,
                'created_at' => now(),
            ]);
        } catch (\Throwable $e) {
            // Lanjutkan jika log table optional
        }

        return response()->json([
            'message' => $newStatus === 'suspended' ? 'Akun pengguna berhasil dibekukan (suspend).' : 'Akun pengguna berhasil diaktifkan kembali.',
            'user' => $targetUser->fresh(['profile.university', 'roles']),
        ]);
    }

    /**
     * 4. Community Reports Management (Laporan Pengguna)
     */
    public function getReports(Request $request): JsonResponse
    {
        $status = $request->query('status', 'all');
        $perPage = min((int) $request->query('per_page', 15), 50);

        $query = \App\Models\Report::with([
            'reporter.profile.university',
            'product.category',
            'product.seller.profile.university',
            'admin',
        ])->where('target_type', 'Product');

        if (!empty($status) && $status !== 'all') {
            $query->where('status', $status);
        }

        $reports = $query->latest()->paginate($perPage);

        return response()->json($reports);
    }

    /**
     * Tindak Lanjut Laporan Komunitas (Resolve, Dismiss, Takedown & Suspend)
     */
    public function resolveReport(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'action' => ['required', 'in:takedown_and_resolve,dismiss,suspend_seller'],
            'admin_note' => ['nullable', 'string', 'max:500'],
        ]);

        /** @var User $admin */
        $admin = $request->user();
        $report = \App\Models\Report::with(['product.seller'])->findOrFail($id);
        $action = $request->input('action');
        $adminNote = $request->input('admin_note');

        if ($action === 'takedown_and_resolve') {
            // Takedown produk
            if ($report->product) {
                $report->product->update(['status' => 'suspended']);
            }
            $report->update([
                'status' => 'resolved',
                'assigned_admin' => $admin->id,
                'resolved_at' => now(),
            ]);
            $msg = 'Iklan berhasil di-takedown dan laporan ditandai selesai.';
        } elseif ($action === 'suspend_seller') {
            // Takedown produk & suspend seller
            if ($report->product) {
                $report->product->update(['status' => 'suspended']);
                if ($report->product->seller && $report->product->seller->id !== $admin->id) {
                    $report->product->seller->update(['status' => 'suspended']);
                    $report->product->seller->tokens()->delete();
                }
            }
            $report->update([
                'status' => 'resolved',
                'assigned_admin' => $admin->id,
                'resolved_at' => now(),
            ]);
            $msg = 'Iklan di-takedown dan akun penjual telah dibekukan permanen.';
        } elseif ($action === 'dismiss') {
            $report->update([
                'status' => 'dismissed',
                'assigned_admin' => $admin->id,
                'resolved_at' => now(),
            ]);
            $msg = 'Laporan ditolak / diabaikan (tidak terbukti melanggar).';
        }

        // Invalidate catalog cache
        Cache::flush();

        return response()->json([
            'message' => $msg,
            'report' => $report->fresh(['reporter', 'product', 'admin']),
        ]);
    }

    /**
     * 5. Seller Activation Verification (FR-017 & FR-018)
     * Mengambil daftar pengajuan aktivasi penjual (pembayaran QRIS Rp1.000)
     */
    public function getSellerActivations(Request $request): JsonResponse
    {
        $status = $request->query('status'); // 'all', 'pending', 'approved', 'rejected'
        $search = $request->query('q');
        $perPage = min((int) $request->query('per_page', 15), 50);

        $query = \App\Models\RegistrationPayment::with([
            'user.profile.university',
            'user.roles',
            'sellerAccount',
        ]);

        if (!empty($status) && $status !== 'all') {
            $query->where('payment_status', $status);
        }

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                    ->orWhere('sender_name', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        $activations = $query->latest()->paginate($perPage);

        $fileService = app(\App\Services\FileStorageService::class);
        $privateDisk = \App\Services\FileStorageService::getPrivateDisk();

        $activations->getCollection()->transform(function ($item) use ($fileService, $privateDisk) {
            if ($item->payment_proof_path) {
                if (str_starts_with($item->payment_proof_path, 'http')) {
                    $item->payment_proof_url = $item->payment_proof_path;
                } elseif (\Illuminate\Support\Facades\Storage::disk($privateDisk)->exists($item->payment_proof_path)) {
                    $item->payment_proof_url = $fileService->getPrivateDocumentUrl($item->payment_proof_path, 30);
                } else {
                    $item->payment_proof_url = '/storage/' . ltrim($item->payment_proof_path, '/');
                }
            } else {
                $item->payment_proof_url = null;
            }
            return $item;
        });

        return response()->json($activations);
    }

    /**
     * Review & Verifikasi Pengajuan Aktivasi Penjual
     */
    public function reviewSellerActivation(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'action' => ['required', 'in:approve,reject'],
            'rejection_reason' => ['required_if:action,reject', 'nullable', 'string', 'max:500'],
        ]);

        /** @var User $admin */
        $admin = $request->user();

        $payment = \App\Models\RegistrationPayment::with(['user', 'sellerAccount'])->findOrFail($id);

        if ($payment->payment_status !== 'pending') {
            return response()->json([
                'message' => 'Pengajuan aktivasi ini sudah pernah diproses sebelumnya (' . $payment->payment_status . ').',
            ], 400);
        }

        if ($request->input('action') === 'approve') {
            $payment->update([
                'payment_status' => 'approved',
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
            ]);

            // Upgrade Seller Account & Attach Role 'seller'
            if ($payment->sellerAccount) {
                $payment->sellerAccount->update([
                    'status' => 'active',
                    'activated_at' => $payment->sellerAccount->activated_at ?? now(),
                ]);

                $paymentType = $payment->payment_type ?? 'activation';
                $targetSlug = $payment->target_slug;

                if ($paymentType === 'boost' && $targetSlug) {
                    $boostPkg = \App\Models\BoostPackage::where('slug', $targetSlug)->first();
                    if ($boostPkg) {
                        app(\App\Services\BoostService::class)->grantBoost(
                            $payment->sellerAccount,
                            $boostPkg,
                            $payment->id,
                            'purchase'
                        );
                    }
                } else {
                    $planSlug = $targetSlug ?: 'starter';
                    $plan = \App\Models\SellerPlan::where('slug', $planSlug)->first();
                    if ($plan && $plan->listing_quota > $payment->sellerAccount->listing_quota) {
                        app(\App\Services\QuotaService::class)->grantPlanQuota(
                            $payment->sellerAccount,
                            $plan,
                            $payment->id,
                            (int) $payment->amount
                        );
                    }
                }
            }

            $sellerRole = \App\Models\Role::firstOrCreate(['name' => 'seller'], ['description' => 'Penjual Mahasiswa Terverifikasi']);
            if (!$payment->user->roles()->where('role_id', $sellerRole->id)->exists()) {
                $payment->user->roles()->attach($sellerRole->id);
            }

            try {
                if ($payment->user?->email) {
                    $labelType = $payment->payment_type === 'boost' ? 'Pembelian Product Boost' : ($payment->payment_type === 'upgrade' ? 'Upgrade Paket Seller' : 'Aktivasi Seller');
                    \Illuminate\Support\Facades\Mail::raw(
                        "Halo {$payment->user->name},\n\n{$labelType} Anda (Invoice {$payment->invoice_number}) telah DISETUJUI oleh Superadmin Jualin.\nKuota/fitur baru Anda sekarang sudah aktif di Dashboard Seller.\n\nSalam,\nTim Jualin",
                        function ($m) use ($payment, $labelType) {
                            $m->to($payment->user->email)->subject("[Jualin] {$labelType} Disetujui");
                        }
                    );
                }
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('Gagal mengirim email approval seller: ' . $e->getMessage());
            }

            return response()->json([
                'message' => 'Aktivasi penjual disetujui! User ' . $payment->user->name . ' telah aktif sebagai seller.',
                'payment' => $payment->fresh(['user.profile.university', 'sellerAccount']),
            ]);
        } else {
            $reason = $request->input('rejection_reason', 'Bukti pembayaran tidak valid atau tidak terbaca.');
            $payment->update([
                'payment_status' => 'rejected',
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
                'rejection_reason' => $reason,
            ]);

            try {
                if ($payment->user?->email) {
                    \Illuminate\Support\Facades\Mail::raw(
                        "Halo {$payment->user->name},\n\nPengajuan pembayaran Anda (Invoice {$payment->invoice_number}) DITOLAK dengan alasan:\n\"{$reason}\"\n\nSilakan unggah ulang bukti transfer yang valid melalui Dashboard Seller.\n\nSalam,\nTim Jualin",
                        function ($m) use ($payment) {
                            $m->to($payment->user->email)->subject('[Jualin] Pembayaran Perlu Diperbaiki');
                        }
                    );
                }
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('Gagal mengirim email penolakan seller: ' . $e->getMessage());
            }

            return response()->json([
                'message' => 'Pengajuan aktivasi penjual ditolak.',
                'payment' => $payment->fresh(['user.profile.university', 'sellerAccount']),
            ]);
        }
    }

    /**
     * Daftar semua paket seller untuk Superadmin.
     */
    public function getPlans(): JsonResponse
    {
        $plans = \App\Models\SellerPlan::orderBy('price')->get();

        return response()->json(['plans' => $plans]);
    }

    /**
     * Tambah paket seller baru.
     */
    public function storePlan(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:100', 'unique:seller_plans,slug'],
            'price' => ['required', 'numeric', 'min:0'],
            'listing_quota' => ['required', 'integer', 'min:1'],
            'bonus_boost_quantity' => ['nullable', 'integer', 'min:0'],
            'bonus_boost_duration_days' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $slug = $validated['slug'] ?? \Illuminate\Support\Str::slug($validated['name']);
        if (\App\Models\SellerPlan::where('slug', $slug)->exists()) {
            $slug .= '-' . substr(uniqid(), -4);
        }

        $plan = \App\Models\SellerPlan::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'price' => $validated['price'],
            'listing_quota' => $validated['listing_quota'],
            'bonus_boost_quantity' => $validated['bonus_boost_quantity'] ?? 0,
            'bonus_boost_duration_days' => $validated['bonus_boost_duration_days'] ?? 0,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return response()->json([
            'message' => 'Paket seller berhasil ditambahkan.',
            'plan' => $plan,
        ], 201);
    }

    /**
     * Perbarui paket seller yang sudah ada.
     */
    public function updatePlan(Request $request, int $id): JsonResponse
    {
        $plan = \App\Models\SellerPlan::findOrFail($id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:100', 'unique:seller_plans,slug,' . $plan->id],
            'price' => ['required', 'numeric', 'min:0'],
            'listing_quota' => ['required', 'integer', 'min:1'],
            'bonus_boost_quantity' => ['nullable', 'integer', 'min:0'],
            'bonus_boost_duration_days' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $plan->update([
            'name' => $validated['name'],
            'slug' => $validated['slug'] ?? $plan->slug,
            'price' => $validated['price'],
            'listing_quota' => $validated['listing_quota'],
            'bonus_boost_quantity' => $validated['bonus_boost_quantity'] ?? 0,
            'bonus_boost_duration_days' => $validated['bonus_boost_duration_days'] ?? 0,
            'is_active' => $validated['is_active'] ?? $plan->is_active,
        ]);

        return response()->json([
            'message' => 'Paket seller berhasil diperbarui.',
            'plan' => $plan->fresh(),
        ]);
    }

    /**
     * Hapus paket seller.
     */
    public function deletePlan(int $id): JsonResponse
    {
        $plan = \App\Models\SellerPlan::findOrFail($id);
        $plan->delete();

        return response()->json([
            'message' => 'Paket seller berhasil dihapus.',
        ]);
    }

    /**
     * Daftar feedback anonim untuk Superadmin.
     */
    public function getFeedbacks(Request $request): JsonResponse
    {
        $status = $request->query('status');
        $perPage = min((int) $request->query('per_page', 10), 50);
        $query = \App\Models\Feedback::latest();

        if ($status && in_array($status, ['unread', 'reviewed'])) {
            $query->where('status', $status);
        }

        $paginated = $query->paginate($perPage);

        return response()->json([
            'feedbacks' => $paginated->items(),
            'current_page' => $paginated->currentPage(),
            'last_page' => $paginated->lastPage(),
            'total_filtered' => $paginated->total(),
            'total_count' => \App\Models\Feedback::count(),
            'unread_count' => \App\Models\Feedback::where('status', 'unread')->count(),
            'reviewed_count' => \App\Models\Feedback::where('status', 'reviewed')->count(),
        ]);
    }

    /**
     * Tandai feedback sudah ditinjau oleh Superadmin.
     */
    public function reviewFeedback(int $id): JsonResponse
    {
        $feedback = \App\Models\Feedback::findOrFail($id);
        $feedback->update([
            'status' => 'reviewed',
            'reviewed_at' => now(),
        ]);

        return response()->json([
            'message' => 'Feedback ditandai sudah ditinjau.',
            'feedback' => $feedback->fresh(),
        ]);
    }
}
