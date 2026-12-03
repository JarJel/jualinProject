import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../api/client';

interface OtpVerificationProps {
  onNavigate: (path: string) => void;
  onVerified?: (user: any) => void;
}

export const OtpVerification: React.FC<OtpVerificationProps> = ({ onNavigate, onVerified }) => {
  const [email, setEmail] = useState<string>('');
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const storedEmail = sessionStorage.getItem('pending_otp_email') || api.getUser()?.email || '';
    const storedDebugOtp = sessionStorage.getItem('pending_debug_otp');
    setEmail(storedEmail);
    if (storedDebugOtp) {
      setDebugOtp(storedDebugOtp);
    }
  }, []);

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setStatusMsg({ type: 'error', text: 'Kode OTP harus berjumlah 6 digit.' });
      return;
    }

    try {
      setLoading(true);
      setStatusMsg(null);
      await api.post('/auth/verify-otp', { otp: otpCode });
      sessionStorage.removeItem('pending_otp_email');
      sessionStorage.removeItem('pending_debug_otp');

      try {
        const me = await api.get<{ user: any }>('/user/profile');
        if (me?.user) {
          api.setUser(me.user);
          if (onVerified) onVerified(me.user);
        }
      } catch {
        // Abaikan jika gagal refresh profile
      }

      sessionStorage.setItem(
        'global_snackbar',
        JSON.stringify({
          type: 'success',
          text: 'Email berhasil diverifikasi! Akun & toko Starter gratis Anda kini aktif.',
        })
      );
      onNavigate('/');
    } catch (err: any) {
      const msg = err?.data?.message || 'Kode OTP tidak valid atau kedaluwarsa.';
      setStatusMsg({ type: 'error', text: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      setResending(true);
      setStatusMsg(null);
      const res = await api.post<{ message: string; debug_otp?: string }>('/auth/resend-otp');
      if (res.debug_otp) {
        setDebugOtp(res.debug_otp);
        sessionStorage.setItem('pending_debug_otp', res.debug_otp);
      }
      setStatusMsg({ type: 'success', text: 'Kode OTP baru telah dikirimkan ke email Anda.' });
    } catch (err: any) {
      const msg = err?.data?.message || 'Gagal mengirim ulang OTP.';
      setStatusMsg({ type: 'error', text: msg });
    } finally {
      setResending(false);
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
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-[11px] uppercase tracking-wider rounded-sm mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5E369C]"></span>
            <span>Verifikasi Akun</span>
          </div>
          <h1 className="font-display font-bold text-3xl text-[#0B0B0C] tracking-tight">
            Masukkan Kode OTP
          </h1>
          <p className="text-sm text-[#0B0B0C]/65 mt-1.5">
            Kami telah mengirimkan 6 digit kode verifikasi ke{' '}
            <span className="font-semibold text-[#0B0B0C]">{email || 'email Anda'}</span>.
          </p>
        </div>

        {debugOtp && (
          <div className="mb-5 p-3.5 bg-[#FAF7FC] border border-[#5E369C]/40 rounded-sm text-xs text-[#0B0B0C] font-mono">
            [DEBUG] Kode OTP Anda: <span className="font-bold text-[#5E369C] text-sm">{debugOtp}</span>
          </div>
        )}

        {statusMsg && (
          <div
            className={`mb-5 p-3.5 rounded-sm border text-xs font-medium ${
              statusMsg.type === 'success'
                ? 'bg-[#ECFDF5] border-[#10B981]/40 text-[#065F46]'
                : 'bg-[#FFF1F2] border-[#E11D48]/40 text-[#9F1239]'
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        <div className="mb-5 p-3.5 rounded-sm bg-[#F4F4F0] border border-[#0B0B0C]/15 text-xs text-[#0B0B0C]/80 leading-relaxed">
          <span className="font-semibold text-[#0B0B0C]">Catatan:</span> Jika email kode OTP belum muncul di{' '}
          <span className="font-semibold">Kotak Masuk / All Inbox</span>, silakan periksa folder{' '}
          <span className="font-semibold text-[#5E369C]">Spam</span> atau <span className="font-semibold text-[#5E369C]">Junk</span> pada email Anda.
        </div>

        <form onSubmit={handleVerifyOtp} className="space-y-5">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-2 font-semibold">
              Kode OTP (6 Digit)
            </label>
            <input
              type="text"
              maxLength={6}
              inputMode="numeric"
              placeholder="000000"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              className="w-full h-14 px-4 bg-[#F4F4F0] border border-[#0B0B0C] rounded-sm text-center font-mono text-2xl font-bold tracking-[0.4em] text-[#0B0B0C] focus:outline-none focus:ring-2 focus:ring-[#5E369C]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-[#0B0B0C] text-[#E1BEEF] font-semibold text-sm rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Memverifikasi...' : 'Verifikasi Sekarang →'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#0B0B0C]/15 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={resending}
            className="font-mono font-semibold text-[#5E369C] hover:underline underline-offset-4 disabled:opacity-50 cursor-pointer"
          >
            {resending ? 'Mengirim...' : 'Kirim Ulang OTP'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/login')}
            className="text-[#0B0B0C]/65 hover:text-[#0B0B0C] font-medium cursor-pointer"
          >
            Kembali ke Login
          </button>
        </div>
      </motion.div>
    </div>
  );
};
