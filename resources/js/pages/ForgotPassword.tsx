import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from '@untitledui/icons';
import { CodeSlots } from '../components/ui';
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
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await api.post<{ message: string }>('/auth/forgot-password', { email });
      setSuccessMsg(res.message);
      setStep('otp');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Gagal mengirim kode OTP. Pastikan email terdaftar.');
    } finally {
      setLoading(false);
    }
  };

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
      }, 500);
    } catch (err: any) {
      setOtpStatus('error');
      setErrorMsg(err?.data?.message || 'Kode OTP salah atau telah kedaluwarsa.');
    } finally {
      setLoading(false);
    }
  };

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
    <div
      className="min-h-[calc(100vh-76px)] bg-[#F4F4F0] text-[#0B0B0C] flex items-center justify-center px-5 py-12"
      style={{
        backgroundSize: '40px 40px',
        backgroundImage:
          'linear-gradient(to right, rgba(11, 11, 12, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 11, 12, 0.05) 1px, transparent 1px)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-md bg-white p-8 sm:p-10 rounded-sm border border-[#0B0B0C] shadow-[8px_8px_0px_0px_#5E369C]"
      >
        <div className="mb-7">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-[11px] uppercase tracking-wider rounded-sm mb-4">
            <span>Pemulihan Akun</span>
          </div>
          <h1 className="font-display font-bold text-3xl text-[#0B0B0C] tracking-tight">
            {step === 'email' && 'Lupa Password?'}
            {step === 'otp' && 'Verifikasi Kode OTP'}
            {step === 'new-password' && 'Buat Password Baru'}
            {step === 'success' && 'Password Diperbarui'}
          </h1>
          <p className="text-sm text-[#0B0B0C]/65 mt-1.5 leading-relaxed">
            {step === 'email' && 'Masukkan email terdaftar Anda untuk menerima kode OTP 6 digit.'}
            {step === 'otp' && (
              <>
                Masukkan 6 digit kode OTP yang dikirim ke{' '}
                <span className="font-mono font-semibold text-[#0B0B0C]">{email}</span>
              </>
            )}
            {step === 'new-password' && 'Silakan buat password baru minimal 8 karakter untuk akun Anda.'}
            {step === 'success' && 'Akun Anda kini siap digunakan kembali.'}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-sm bg-[#FFF1F2] border border-[#E11D48]/40 text-xs font-medium text-[#9F1239]">
            {errorMsg}
          </div>
        )}

        {/* STEP 1: INPUT EMAIL */}
        {step === 'email' && (
          <form onSubmit={handleRequestOtp} className="space-y-5">
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                Alamat Email Akun
              </label>
              <input
                type="email"
                placeholder="nama@gmail.com atau nama@kampus.ac.id"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-[#0B0B0C] text-[#E1BEEF] font-semibold text-sm rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Mengirim Kode OTP...' : 'Kirim Kode OTP →'}
            </button>

            <div className="pt-4 border-t border-[#0B0B0C]/15 text-center">
              <button
                type="button"
                onClick={() => onNavigate('/login')}
                className="font-mono text-xs font-semibold text-[#5E369C] hover:underline underline-offset-4 cursor-pointer"
              >
                &larr; Kembali ke Halaman Masuk
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: VERIFIKASI KODE OTP */}
        {step === 'otp' && (
          <div className="space-y-5">
            <div className="p-3.5 rounded-sm bg-[#F4F4F0] border border-[#0B0B0C]/15 text-xs text-[#0B0B0C]/80 leading-relaxed">
              <span className="font-semibold text-[#0B0B0C]">Catatan:</span> Jika email kode OTP belum muncul di{' '}
              <span className="font-semibold">Kotak Masuk / All Inbox</span>, silakan periksa folder{' '}
              <span className="font-semibold text-[#5E369C]">Spam</span> atau <span className="font-semibold text-[#5E369C]">Junk</span>.
            </div>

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
                radius={4}
                accentColor="#5E369C"
                inkColor="#0B0B0C"
                slotColor="#F4F4F0"
                digitColor="#0B0B0C"
                dangerColor="#E11D48"
              />
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleVerifyOtp()}
              className="w-full h-12 bg-[#0B0B0C] text-[#E1BEEF] font-semibold text-sm rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Memverifikasi...' : 'Verifikasi & Lanjutkan →'}
            </button>

            <div className="pt-4 border-t border-[#0B0B0C]/15 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setOtp('');
                  setStep('email');
                }}
                className="text-[#0B0B0C]/65 hover:text-[#0B0B0C] font-medium cursor-pointer"
              >
                Ganti Email
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={(e) => handleRequestOtp(e as any)}
                className="font-mono font-semibold text-[#5E369C] hover:underline underline-offset-4 disabled:opacity-50 cursor-pointer"
              >
                Kirim Ulang OTP
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: BUAT PASSWORD BARU */}
        {step === 'new-password' && (
          <form onSubmit={handleResetPassword} className="space-y-5">
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                Password Baru
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimal 8 karakter"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 pl-3.5 pr-10 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0B0B0C]/55 hover:text-[#0B0B0C] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                Konfirmasi Password Baru
              </label>
              <div className="relative">
                <input
                  type={showPasswordConfirmation ? 'text' : 'password'}
                  placeholder="Ulangi password baru"
                  required
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  className="w-full h-11 pl-3.5 pr-10 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswordConfirmation((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0B0B0C]/55 hover:text-[#0B0B0C] cursor-pointer"
                >
                  {showPasswordConfirmation ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-[#0B0B0C] text-[#E1BEEF] font-semibold text-sm rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Menyimpan Password...' : 'Simpan Password Baru →'}
            </button>
          </form>
        )}

        {/* STEP 4: SELESAI */}
        {step === 'success' && (
          <div className="space-y-5 text-center">
            <div className="w-12 h-12 rounded-sm bg-[#ECFDF5] border border-[#10B981] text-[#065F46] flex items-center justify-center mx-auto font-mono text-xl font-bold">
              ✓
            </div>
            <p className="text-sm text-[#0B0B0C]/75 leading-relaxed">
              {successMsg || 'Password berhasil diperbarui. Silakan masuk menggunakan password baru Anda.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="w-full h-12 bg-[#0B0B0C] text-[#E1BEEF] font-semibold text-sm rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors cursor-pointer"
            >
              Masuk Sekarang →
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
