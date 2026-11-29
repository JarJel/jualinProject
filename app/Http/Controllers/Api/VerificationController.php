<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Verification\SubmitKtmRequest;
use App\Models\StudentVerification;
use App\Models\University;
use App\Models\User;
use App\Services\FileStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VerificationController extends Controller
{
    protected FileStorageService $fileStorage;

    public function __construct(FileStorageService $fileStorage)
    {
        $this->fileStorage = $fileStorage;
    }

    /**
     * FR-011: Ambil daftar universitas aktif beserta daftar domain email resminya
     */
    public function getUniversities(): JsonResponse
    {
        $universities = University::where('status', 'active')
            ->select(['id', 'name', 'slug', 'email_domains', 'logo', 'city', 'province'])
            ->get();

        return response()->json([
            'universities' => $universities,
        ]);
    }

    /**
     * FR-014: Cek status verifikasi mahasiswa akun saat ini
     */
    public function status(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        // 1. Cek apakah otomatis terverifikasi via email kampus
        $isCampusEmailVerified = !empty($user->email_verified_at) && $user->email_type === 'campus';

        // 2. Cek riwayat pengajuan KTM terakhir
        $latestKtm = StudentVerification::where('user_id', $user->id)
            ->latest('id')
            ->first();

        $overallStatus = 'unverified';
        if ($isCampusEmailVerified) {
            $overallStatus = 'verified';
        } elseif ($latestKtm) {
            $overallStatus = $latestKtm->status; // 'pending', 'approved', 'rejected'
        }

        return response()->json([
            'status' => $overallStatus,
            'verification_type' => $user->email_type === 'campus' ? 'campus_email' : 'student_card',
            'is_campus_email' => $user->email_type === 'campus',
            'email_verified_at' => $user->email_verified_at,
            'latest_submission' => $latestKtm ? [
                'id' => $latestKtm->id,
                'status' => $latestKtm->status,
                'submitted_at' => $latestKtm->submitted_at,
                'reviewed_at' => $latestKtm->reviewed_at,
                'rejection_reason' => $latestKtm->rejection_reason,
            ] : null,
        ]);
    }

    /**
     * FR-013 & FR-018: Unggah Foto KTM untuk Verifikasi Mahasiswa (Email Pribadi)
     */
    public function submitKtm(SubmitKtmRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        // Jika sudah terverifikasi otomatis via email kampus
        if ($user->email_type === 'campus' && !empty($user->email_verified_at)) {
            return response()->json([
                'message' => 'Akun Anda sudah terverifikasi secara otomatis melalui email kampus resmi.',
            ], 400);
        }

        // Cek apakah ada pengajuan KTM yang masih berstatus pending
        $pendingKtm = StudentVerification::where('user_id', $user->id)
            ->where('status', 'pending')
            ->first();

        if ($pendingKtm) {
            return response()->json([
                'message' => 'Anda masih memiliki pengajuan verifikasi KTM yang sedang ditinjau oleh admin.',
                'submission' => $pendingKtm,
            ], 409);
        }

        // Simpan dokumen KTM ke STORAGE PRIVAT aman
        $file = $request->file('ktm_image');
        $storedPath = $this->fileStorage->uploadStudentKtm($file, $user->id);

        // Update profil jika ada perubahan kampus atau NIM
        if ($request->filled('university_id') || $request->filled('student_number')) {
            $user->profile()->updateOrCreate(
                ['user_id' => $user->id],
                array_filter([
                    'university_id' => $request->input('university_id'),
                    'student_number' => $request->input('student_number'),
                ])
            );
        }

        // Catat pengajuan verifikasi baru
        $verification = StudentVerification::create([
            'user_id' => $user->id,
            'verification_method' => 'student_card',
            'document_path' => $storedPath,
            'status' => 'pending',
            'submitted_at' => now(),
        ]);

        return response()->json([
            'message' => 'Dokumen KTM berhasil diunggah. Mohon menunggu peninjauan oleh tim admin.',
            'verification' => $verification,
        ], 201);
    }

    /**
     * FR-015: Superadmin Melihat Antrean Pengajuan KTM yang Pending
     */
    public function pendingVerifications(): JsonResponse
    {
        $submissions = StudentVerification::with(['user.profile.university'])
            ->where('status', 'pending')
            ->latest('submitted_at')
            ->paginate(15);

        // Tambahkan Temporary Signed URL agar admin bisa melihat preview gambar KTM
        $submissions->getCollection()->transform(function ($item) {
            $item->document_preview_url = $item->document_path 
                ? $this->fileStorage->getPrivateDocumentUrl($item->document_path, 30) 
                : null;
            return $item;
        });

        return response()->json($submissions);
    }

    /**
     * FR-016: Superadmin Menyetujui atau Menolak Verifikasi KTM
     */
    public function reviewVerification(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'action' => ['required', 'in:approve,reject'],
            'rejection_reason' => ['required_if:action,reject', 'nullable', 'string', 'max:500'],
        ]);

        $verification = StudentVerification::findOrFail($id);

        if ($verification->status !== 'pending') {
            return response()->json([
                'message' => 'Pengajuan ini sudah pernah diproses sebelumnya.',
            ], 400);
        }

        $action = $request->input('action');
        $adminId = $request->user()->id;

        if ($action === 'approve') {
            $verification->update([
                'status' => 'approved',
                'reviewed_by' => $adminId,
                'reviewed_at' => now(),
                'rejection_reason' => null,
            ]);

            // Set email_verified_at pada user jika disetujui
            $verification->user()->update([
                'email_verified_at' => now(),
            ]);

            $message = 'Verifikasi KTM mahasiswa berhasil disetujui.';
        } else {
            $verification->update([
                'status' => 'rejected',
                'reviewed_by' => $adminId,
                'reviewed_at' => now(),
                'rejection_reason' => $request->input('rejection_reason', 'Dokumen tidak memenuhi persyaratan verifikasi.'),
            ]);

            $message = 'Verifikasi KTM mahasiswa telah ditolak.';
        }

        return response()->json([
            'message' => $message,
            'verification' => $verification->fresh(),
        ]);
    }
}
