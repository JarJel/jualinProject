import React, { useState } from 'react';
import { Button, Input, CodeSlots } from '../components/ui';
import api from '../api/client';

interface ForgotPasswordProps {
  onNavigate: (path: string) => void;
}

type Step = 'email' | 'otp' | 'new-password' | 'success';

export const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onNavigate }) => {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpStatus, setOtpStatus] = useState<'idle' | 'error' | 'success'>('idle');
  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // 1. Kirim OTP ke Email
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await api.post<{ message: string }>('/auth/forgot-password', {
        email,
      });
      setSuccessMsg(res.message);
      setStep('otp');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Gagal mengirim kode OTP. Pastikan email terdaftar.');
    } finally {
      setLoading(false);
    }
  };

  // 2. Verifikasi 6 Digit OTP via CodeSlots
  const handleVerifyOtp = async (codeToVerify?: string) => {
    const code = codeToVerify || otp;
    if (code.length < 6) {
      setErrorMsg('Harap masukkan 6 digit kode OTP secara lengkap.');
      return;
    }

    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await api.post<{ message: string; reset_token: string }>('/auth/verify-reset-otp', {
        email,
        otp: code,
      });
      setOtpStatus('success');
      setResetToken(res.reset_token);

      setTimeout(() => {
        setStep('new-password');
        setOtpStatus('idle');
      }, 600);
    } catch (err: any) {
      setOtpStatus('error');
      setErrorMsg(err?.data?.message || 'Kode OTP salah atau telah kedaluwarsa.');
    } finally {
      setLoading(false);
    }
  };

  // 3. Simpan Password Baru
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password !== passwordConfirmation) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }

    setLoading(true);

    try {
      const res = await api.post<{ message: string }>('/auth/reset-password', {
        email,
        token: resetToken,
        password,
        password_confirmation: passwordConfirmation,
      });
      setSuccessMsg(res.message);
      setStep('success');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Gagal mereset password. Silakan coba kembali.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 bg-white p-8 sm:p-10 rounded-3xl border border-[#EAE2F2] shadow-sm">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-12 h-12 bg-[#FAF7FC] text-[#5E369C] border border-[#CE93D8]/50 rounded-2xl flex items-center justify-center mx-auto mb-4 font-bold">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1F1235]">
          {step === 'email' && 'Lupa Password?'}
          {step === 'otp' && 'Verifikasi Kode OTP'}
          {step === 'new-password' && 'Buat Password Baru'}
          {step === 'success' && 'Password Diperbarui!'}
        </h2>
        <p className="text-xs sm:text-sm text-[#6E5D85] mt-1.5">
          {step === 'email' && 'Masukkan email terdaftar Anda untuk menerima kode OTP'}
          {step === 'otp' && `Masukkan 6 digit kode yang telah dikirim ke ${email}`}
          {step === 'new-password' && 'Silakan buat password baru minimal 8 karakter'}
          {step === 'success' && 'Akun Anda siap digunakan kembali'}
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-[#FFF1F2] border border-[#E11D48]/30 rounded-2xl text-xs text-[#9F1239] mb-5">
          {errorMsg}
        </div>
      )}

      {/* STEP 1: INPUT EMAIL */}
      {step === 'email' && (
        <form onSubmit={handleRequestOtp} className="space-y-4">
          <Input
            label="Alamat Email Akun"
            type="email"
            placeholder="nama@kampus.ac.id atau nama@gmail.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            isLoading={loading}
          >
            Kirim Kode OTP &rarr;
          </Button>

          <div className="text-center pt-4">
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="text-xs font-semibold text-[#5E369C] hover:text-[#EC407A] transition-colors"
            >
              &larr; Kembali ke Halaman Masuk
            </button>
          </div>
        </form>
      )}

      {/* STEP 2: VERIFIKASI DENGAN CODE SLOTS */}
      {step === 'otp' && (
        <div className="space-y-6 text-center">
          <p className="text-xs text-[#6E5D85]">
            Silakan buka inbox atau folder spam email <strong>{email}</strong> Anda dan masukkan 6 digit kode OTP.
          </p>

          <div className="py-2 flex justify-center">
            <CodeSlots
              length={6}
              value={otp}
              status={otpStatus}
              autoFocus
              onChange={(val) => {
                setOtp(val);
                setOtpStatus('idle');
              }}
              onComplete={(code) => {
                setOtp(code);
                handleVerifyOtp(code);
              }}
              slotSize={46}
              gap={8}
              radius={14}
              accentColor="#5E369C"
              inkColor="#EC407A"
              slotColor="#FAF7FC"
              digitColor="#1F1235"
              dangerColor="#E11D48"
            />
          </div>

          <Button
            type="button"
            variant="primary"
            className="w-full"
            isLoading={loading}
            onClick={() => handleVerifyOtp()}
          >
            Verifikasi &amp; Lanjutkan &rarr;
          </Button>

          <div className="flex items-center justify-between text-xs pt-2">
            <button
              type="button"
              onClick={() => setStep('email')}
              className="text-[#6E5D85] hover:text-[#1F1235]"
            >
              Ganti Email
            </button>
            <button
              type="button"
              onClick={(e) => handleRequestOtp(e as any)}
              className="font-bold text-[#5E369C] hover:text-[#EC407A]"
            >
              Kirim Ulang OTP
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: BUAT PASSWORD BARU */}
      {step === 'new-password' && (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <Input
            label="Password Baru"
            type="password"
            placeholder="Minimal 8 karakter"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Input
            label="Konfirmasi Password Baru"
            type="password"
            placeholder="Ulangi password baru"
            required
            value={passwordConfirmation}
            onChange={(e) => setPasswordConfirmation(e.target.value)}
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            isLoading={loading}
          >
            Simpan Password Baru &rarr;
          </Button>
        </form>
      )}

      {/* STEP 4: SELESAI */}
      {step === 'success' && (
        <div className="text-center space-y-5">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
            ✓
          </div>
          <p className="text-sm text-[#6E5D85]">
            {successMsg || 'Password berhasil diperbarui. Silakan masuk menggunakan password baru Anda.'}
          </p>
          <Button
            type="button"
            variant="primary"
            className="w-full"
            onClick={() => onNavigate('/login')}
          >
            Masuk Sekarang
          </Button>
        </div>
      )}
    </div>
  );
};
export default ForgotPassword;
