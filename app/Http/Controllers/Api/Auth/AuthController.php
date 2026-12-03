<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ChangePasswordRequest;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\UpdateProfileRequest;
use App\Mail\OtpVerificationMail;
use App\Models\EmailVerificationOtp;
use App\Models\Role;
use App\Models\University;
use App\Models\User;
use App\Models\UserProfile;
use App\Services\QuotaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * FR-001 & FR-003: Registrasi Akun Mahasiswa Baru & Pengiriman Kode OTP
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $universityId = $this->resolveUniversityId($validated);

        $existingUser = User::where('email', $validated['email'])->first();

        if ($existingUser && is_null($existingUser->email_verified_at)) {
            $existingUser->update([
                'name' => $validated['name'],
                'password' => $validated['password'],
                'status' => 'active',
            ]);

            UserProfile::updateOrCreate(
                ['user_id' => $existingUser->id],
                [
                    'university_id' => $universityId,
                    'student_number' => $validated['student_number'] ?? null,
                ]
            );

            $studentRole = Role::firstOrCreate(['name' => 'student'], ['description' => 'Mahasiswa']);
            $existingUser->roles()->syncWithoutDetaching([$studentRole->id]);
            $user = $existingUser;
        } else {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'email_type' => 'personal', // Fleksibel untuk semua email
                'password' => $validated['password'],
                'status' => 'active',
                'email_verified_at' => null, // Wajib diverifikasi via OTP
            ]);

            UserProfile::create([
                'user_id' => $user->id,
                'university_id' => $universityId,
                'student_number' => $validated['student_number'] ?? null,
            ]);

            $studentRole = Role::firstOrCreate(['name' => 'student'], ['description' => 'Mahasiswa']);
            $user->roles()->attach($studentRole->id);
        }

        // Otomatis aktifkan paket Starter gratis (5 kuota listing) agar langsung bisa akses Dashboard Seller
        app(QuotaService::class)->activateFreeStarter($user);

        // Generate 6-Digit OTP Verifikasi Email (Masa berlaku 10 menit)
        $otp = (string) random_int(100000, 999999);
        EmailVerificationOtp::updateOrCreate(
            ['email' => $user->email],
            [
                'otp' => $otp,
                'expires_at' => now()->addMinutes(10),
            ]
        );

        // Catat ke log
        Log::info("Kode OTP Verifikasi Email untuk {$user->email}: {$otp}");

        // Kirim email langsung ke pengguna via Laravel Mail
        try {
            Mail::to($user->email)->send(new OtpVerificationMail($otp, 'Verifikasi Akun Mahasiswa'));
        } catch (\Throwable $e) {
            Log::error("Gagal mengirim email OTP verifikasi ke {$user->email}: " . $e->getMessage());
        }

        // Buat Bearer Token
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Registrasi akun berhasil. Kode OTP verifikasi telah dikirim ke email Anda.',
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => $user->fresh()->load('profile.university', 'roles', 'sellerAccount'),
        ], 201);
    }

    /**
     * Resolve ID universitas dari ID database atau nama custom baru.
     */
    private function resolveUniversityId(array $validated): ?int
    {
        $rawUni = !empty($validated['university_id'])
            ? $validated['university_id']
            : ($validated['custom_university'] ?? null);

        if (empty($rawUni)) {
            return null;
        }

        if (is_numeric($rawUni)) {
            return (int) $rawUni;
        }

        $cleanUniName = trim((string) $rawUni);
        $uni = \App\Models\University::firstOrCreate(
            ['slug' => Str::slug($cleanUniName)],
            [
                'name' => $cleanUniName,
                'email_domains' => [],
                'city' => 'Bandung',
                'province' => 'Jawa Barat',
                'status' => 'active',
            ]
        );

        return $uni->id;
    }

    /**
     * FR-003: Verifikasi Kode OTP Email
     */
    public function verifyEmailOtp(Request $request): JsonResponse
    {
        $request->validate([
            'otp' => ['required', 'string', 'size:6'],
        ]);

        /** @var User $user */
        $user = $request->user();

        if ($user->email_verified_at) {
            return response()->json([
                'message' => 'Email Anda sudah terverifikasi sebelumnya.',
                'email_verified_at' => $user->email_verified_at,
            ]);
        }

        $record = EmailVerificationOtp::where('email', $user->email)->first();

        if (!$record || $record->otp !== $request->input('otp')) {
            return response()->json([
                'message' => 'Kode OTP salah. Silakan periksa kembali email Anda.',
            ], 422);
        }

        if (now()->isAfter($record->expires_at)) {
            return response()->json([
                'message' => 'Kode OTP telah kedaluwarsa. Silakan minta kode baru.',
            ], 422);
        }

        // Tandai email terverifikasi
        $user->update([
            'email_verified_at' => now(),
        ]);

        // Hapus OTP yang sudah terpakai
        $record->delete();

        return response()->json([
            'message' => 'Email berhasil diverifikasi! Akun Anda kini aktif sepenuhnya.',
            'user' => $user->fresh()->load('profile.university', 'roles', 'sellerAccount'),
        ]);
    }

    /**
     * FR-003: Kirim Ulang Kode OTP (Resend OTP)
     */
    public function resendEmailOtp(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->email_verified_at) {
            return response()->json([
                'message' => 'Email Anda sudah terverifikasi.',
            ]);
        }

        $throttleKey = 'resend-otp|' . $user->id;
        if (RateLimiter::tooManyAttempts($throttleKey, 1)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return response()->json([
                'message' => 'Harap tunggu ' . $seconds . ' detik sebelum meminta kode OTP kembali.',
            ], 429);
        }

        RateLimiter::hit($throttleKey, 60); // Maksimal 1x per menit

        $otp = (string) random_int(100000, 999999);
        EmailVerificationOtp::updateOrCreate(
            ['email' => $user->email],
            [
                'otp' => $otp,
                'expires_at' => now()->addMinutes(10),
            ]
        );

        Log::info("Kirim Ulang Kode OTP Verifikasi Email untuk {$user->email}: {$otp}");

        // Kirim email langsung ke pengguna via Laravel Mail
        try {
            Mail::to($user->email)->send(new OtpVerificationMail($otp, 'Kirim Ulang OTP Verifikasi'));
        } catch (\Throwable $e) {
            Log::error("Gagal mengirim ulang email OTP ke {$user->email}: " . $e->getMessage());
        }

        return response()->json([
            'message' => 'Kode OTP baru telah dikirim ke email Anda. Silakan periksa inbox email Anda.',
        ]);
    }

    /**
     * FR-002 & FR-008: Login dengan Rate Limiting (Maks 5 percobaan gagal per menit)
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $throttleKey = Str::lower($request->input('email')) . '|' . $request->ip();

        // Pembatasan Rate Limiting: Maksimal 5 percobaan per 60 detik
        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            return response()->json([
                'message' => 'Terlalu banyak percobaan login yang gagal. Silakan coba lagi dalam ' . $seconds . ' detik.',
                'retry_after' => $seconds,
            ], 429);
        }

        $user = User::where('email', $request->input('email'))->first();

        if (!$user || !Hash::check($request->input('password'), $user->password)) {
            RateLimiter::hit($throttleKey, 60);

            throw ValidationException::withMessages([
                'email' => ['Kombinasi email dan password tidak sesuai dengan data kami.'],
            ]);
        }

        RateLimiter::clear($throttleKey);

        // Periksa apakah akun dalam status suspended atau deleted
        if ($user->status !== 'active') {
            return response()->json([
                'message' => 'Akun Anda sedang dinonaktifkan atau ditangguhkan.',
            ], 403);
        }

        // Hapus token lama jika ada, lalu buat Bearer Token baru
        $user->tokens()->delete();
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil.',
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => $user->load('profile.university', 'roles', 'sellerAccount'),
        ]);
    }

    /**
     * FR-002: Logout (Revoke Bearer Token)
     */
    public function logout(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user) {
            // Hapus token yang sedang digunakan untuk request saat ini
            $user->currentAccessToken()->delete();
        }

        return response()->json([
            'message' => 'Logout berhasil. Token telah dicabut.',
        ]);
    }

    /**
     * FR-005 & FR-007: Dapatkan Detail Profil & Role
     */
    public function profile(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return response()->json([
            'user' => $user->loadMissing(['profile.university', 'roles', 'sellerAccount']),
        ]);
    }

    /**
     * FR-005: Update Profil Pengguna
     */
    public function updateProfile(UpdateProfileRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $validated = $request->validated();

        if (isset($validated['name'])) {
            $user->update(['name' => $validated['name']]);
        }

        $user->profile()->updateOrCreate(
            ['user_id' => $user->id],
            collect($validated)->except('name')->toArray()
        );

        return response()->json([
            'message' => 'Profil berhasil diperbarui.',
            'user' => $user->fresh()->load('profile.university', 'roles', 'sellerAccount'),
        ]);
    }

    /**
     * FR-006: Ganti Password
     */
    public function changePassword(ChangePasswordRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $user->update([
            'password' => Hash::make($request->validated()['password']),
        ]);

        return response()->json([
            'message' => 'Password berhasil diperbarui.',
        ]);
    }
}
