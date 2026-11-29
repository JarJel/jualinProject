<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Mail\OtpVerificationMail;
use App\Models\EmailVerificationOtp;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class PasswordResetController extends Controller
{
    /**
     * FR-004: Kirim Kode OTP 6 Digit untuk Lupa Password
     */
    public function forgotPassword(Request $request): JsonResponse
    {
        $request->validate([
            'email' => ['required', 'email', 'exists:users,email'],
        ], [
            'email.exists' => 'Email tidak terdaftar di sistem Jualin.',
        ]);

        $email = $request->input('email');

        // Rate limiting kirim OTP: max 1 per 60 detik
        $throttleKey = 'forgot-password-otp|' . $email;
        if (RateLimiter::tooManyAttempts($throttleKey, 1)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return response()->json([
                'message' => 'Harap tunggu ' . $seconds . ' detik sebelum meminta kode OTP reset password kembali.',
            ], 429);
        }
        RateLimiter::hit($throttleKey, 60);

        // Generate 6 digit OTP
        $otp = (string) random_int(100000, 999999);

        EmailVerificationOtp::updateOrCreate(
            ['email' => $email],
            [
                'otp' => $otp,
                'expires_at' => now()->addMinutes(15),
            ]
        );

        Log::info("Kode OTP Lupa Password untuk {$email}: {$otp}");

        // Kirim email langsung ke pengguna via Laravel Mail
        try {
            Mail::to($email)->send(new OtpVerificationMail($otp, 'Reset Password'));
        } catch (\Throwable $e) {
            Log::error("Gagal mengirim email OTP ke {$email}: " . $e->getMessage());
        }

        return response()->json([
            'message' => 'Kode OTP reset password telah dikirim ke alamat email Anda. Silakan periksa kotak masuk atau spam email Anda.',
        ]);
    }

    /**
     * FR-004: Verifikasi Kode OTP Reset Password
     */
    public function verifyResetOtp(Request $request): JsonResponse
    {
        $request->validate([
            'email' => ['required', 'email', 'exists:users,email'],
            'otp' => ['required', 'string', 'size:6'],
        ]);

        $record = EmailVerificationOtp::where('email', $request->input('email'))
            ->where('otp', $request->input('otp'))
            ->first();

        if (!$record || $record->isExpired()) {
            return response()->json([
                'message' => 'Kode OTP tidak valid atau telah kedaluwarsa.',
            ], 422);
        }

        // Generate reset token sementara untuk langkah ganti password
        $resetToken = Str::random(60);
        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $request->input('email')],
            [
                'token' => Hash::make($resetToken),
                'created_at' => now(),
            ]
        );

        // Hapus OTP yang sudah digunakan
        $record->delete();

        return response()->json([
            'message' => 'Kode OTP berhasil diverifikasi.',
            'reset_token' => $resetToken,
        ]);
    }

    /**
     * FR-004 & FR-006: Simpan Password Baru Menggunakan Token Hasil Verifikasi OTP
     */
    public function resetPassword(Request $request): JsonResponse
    {
        $request->validate([
            'email' => ['required', 'email', 'exists:users,email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $record = DB::table('password_reset_tokens')
            ->where('email', $request->input('email'))
            ->first();

        if (!$record || !Hash::check($request->input('token'), $record->token)) {
            return response()->json([
                'message' => 'Token reset password tidak valid atau sesi telah kedaluwarsa.',
            ], 422);
        }

        if (now()->diffInMinutes($record->created_at) > 30) {
            DB::table('password_reset_tokens')->where('email', $request->input('email'))->delete();
            return response()->json([
                'message' => 'Sesi reset password telah kedaluwarsa. Silakan ulangi proses lupa password.',
            ], 422);
        }

        $user = User::where('email', $request->input('email'))->first();
        if ($user) {
            $user->update([
                'password' => Hash::make($request->input('password')),
            ]);
            // Revoke semua sesi login lama agar aman
            $user->tokens()->delete();
        }

        DB::table('password_reset_tokens')->where('email', $request->input('email'))->delete();

        return response()->json([
            'message' => 'Password akun Anda berhasil diperbarui! Silakan masuk dengan password baru.',
        ]);
    }
}
