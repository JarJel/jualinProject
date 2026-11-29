<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RegistrationPayment;
use App\Models\Role;
use App\Models\SellerAccount;
use App\Models\StudentVerification;
use App\Models\User;
use App\Services\FileStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SellerActivationController extends Controller
{
    protected FileStorageService $fileService;

    public function __construct(FileStorageService $fileService)
    {
        $this->fileService = $fileService;
    }

    /**
     * Dapatkan status aktivasi seller & data tagihan pembayaran
     */
    public function getStatus(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $sellerAccount = SellerAccount::firstOrCreate(
            ['user_id' => $user->id],
            ['status' => 'pending']
        );

        // Ambil pembayaran terakhir
        $latestPayment = RegistrationPayment::where('seller_account_id', $sellerAccount->id)
            ->latest()
            ->first();

        // Jika pembayaran sudah approved tetapi seller account belum di-upgrade, lakukan sinkronisasi otomatis
        if ($latestPayment && $latestPayment->payment_status === 'approved' && $sellerAccount->status !== 'active') {
            $this->activateSeller($user, $sellerAccount);
            $sellerAccount->refresh();
        }

        // Periksa status verifikasi mahasiswa
        $studentVerification = StudentVerification::where('user_id', $user->id)
            ->latest()
            ->first();

        $hasCampusEmail = str_ends_with(strtolower($user->email), '.ac.id') || str_ends_with(strtolower($user->email), '.edu');
        $isStudentVerified = $hasCampusEmail || ($studentVerification && $studentVerification->status === 'approved');

        return response()->json([
            'seller_account' => $sellerAccount,
            'is_seller' => $sellerAccount->status === 'active',
            'is_student_verified' => $isStudentVerified,
            'verification_method' => $hasCampusEmail ? 'campus_email' : 'ktm',
            'needs_ktm' => !$isStudentVerified,
            'latest_payment' => $latestPayment,
        ]);
    }

    /**
     * Submit Bukti Pembayaran QRIS Rp 1.000
     */
    public function submitPayment(Request $request): JsonResponse
    {
        $request->validate([
            'sender_name' => ['required', 'string', 'max:150'],
            'payment_proof' => ['required', 'file', 'mimes:jpeg,png,jpg,webp,heic', 'max:10240'], // Mendukung hingga 10MB dan format webp/heic
            'payment_type' => ['nullable', 'in:activation,upgrade,boost'],
            'plan_slug' => ['nullable', 'string', 'max:100'],
            'boost_slug' => ['nullable', 'string', 'max:100'],
            'amount' => ['nullable', 'numeric', 'min:0'],
        ], [
            'sender_name.required' => 'Nama pemilik rekening/e-wallet pengirim wajib diisi.',
            'payment_proof.required' => 'Tangkapan layar bukti transfer QRIS wajib diunggah.',
            'payment_proof.mimes' => 'Format file bukti transfer harus berupa JPG, PNG, atau WEBP.',
            'payment_proof.max' => 'Ukuran file bukti pembayaran maksimal adalah 10 MB.',
        ]);

        /** @var User $user */
        $user = $request->user();

        $sellerAccount = SellerAccount::firstOrCreate(
            ['user_id' => $user->id],
            ['status' => 'pending']
        );

        $paymentType = $request->input('payment_type', 'activation');

        if ($paymentType === 'activation' && $sellerAccount->status === 'active') {
            return response()->json([
                'message' => 'Akun Anda sudah berstatus sebagai Seller Aktif.',
            ], 400);
        }

        // Upload bukti pembayaran ke storage private
        $proofPath = $this->fileService->uploadPaymentProof(
            $request->file('payment_proof'),
            $user->id
        );

        $invoiceNumber = 'INV-' . strtoupper(Str::random(4)) . '-' . date('Ymd') . '-' . sprintf('%04d', $user->id);

        $amount = $request->filled('amount') ? (float) $request->input('amount') : 1000.00;
        $targetSlug = $paymentType === 'boost'
            ? $request->input('boost_slug', 'boost-basic')
            : $request->input('plan_slug', 'starter');

        $payment = RegistrationPayment::create([
            'user_id' => $user->id,
            'seller_account_id' => $sellerAccount->id,
            'invoice_number' => $invoiceNumber,
            'payment_type' => $paymentType,
            'target_slug' => $targetSlug,
            'amount' => $amount,
            'payment_method' => 'static_qris',
            'payment_proof_path' => $proofPath,
            'sender_name' => $request->input('sender_name'),
            'payment_status' => 'pending',
            'submitted_at' => now(),
        ]);

        return response()->json([
            'message' => 'Bukti pembayaran berhasil diunggah! Tim Admin Jualin akan memvalidasi pembayaran Anda.',
            'payment' => $payment,
            'seller_account' => $sellerAccount,
        ], 201);
    }

    /**
     * Logika Bisnis: Role Upgrading & Aktivasi Seller Otomatis
     * Dipanggil saat pembayaran tervalidasi dan syarat mahasiswa terpenuhi
     */
    public function activateSeller(User $user, SellerAccount $sellerAccount, ?int $reviewerId = null): void
    {
        // 1. Ubah status seller account menjadi active dan catat tanggal aktivasi
        $sellerAccount->update([
            'status' => 'active',
            'activated_at' => now(),
        ]);

        // 2. Berikan role 'seller' ke tabel user_roles
        $sellerRole = Role::firstOrCreate(['name' => 'seller'], ['description' => 'Penjual Mahasiswa Terverifikasi']);
        if (!$user->roles()->where('role_id', $sellerRole->id)->exists()) {
            $user->roles()->attach($sellerRole->id);
        }
    }

    /**
     * Simulasi / Admin Approval Pembayaran QRIS (Role Upgrading)
     */
    public function reviewPayment(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'action' => ['required', 'in:approve,reject'],
            'rejection_reason' => ['required_if:action,reject', 'nullable', 'string', 'max:500'],
        ]);

        /** @var User $admin */
        $admin = $request->user();

        $payment = RegistrationPayment::with(['user', 'sellerAccount'])->findOrFail($id);

        if ($payment->payment_status !== 'pending') {
            return response()->json([
                'message' => 'Pembayaran ini sudah pernah diproses sebelumnya.',
            ], 400);
        }

        if ($request->input('action') === 'approve') {
            $payment->update([
                'payment_status' => 'approved',
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
            ]);

            // Eksekusi Role Upgrading & Aktivasi Seller
            $this->activateSeller($payment->user, $payment->sellerAccount, $admin->id);

            return response()->json([
                'message' => 'Pembayaran disetujui! Akun pengguna berhasil di-upgrade menjadi Seller Aktif.',
                'payment' => $payment,
            ]);
        } else {
            $payment->update([
                'payment_status' => 'rejected',
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
                'rejection_reason' => $request->input('rejection_reason'),
            ]);

            return response()->json([
                'message' => 'Pembayaran ditolak.',
                'payment' => $payment,
            ]);
        }
    }
}
