import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from '@untitledui/icons';
import api from '../api/client';

interface AuthProps {
  onNavigate: (path: string) => void;
  onLoginSuccess?: (user: any) => void;
}

export const Login: React.FC<AuthProps> = ({ onNavigate, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [emailHistory] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('jualin_email_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    try {
      setLoading(true);
      const res = await api.post<{ message: string; token: string; user: any }>('/auth/login', {
        email,
        password,
      });

      if (res.token) {
        api.setToken(res.token);
      }

      try {
        const nextHistory = [email, ...emailHistory.filter((e) => e !== email)].slice(0, 5);
        localStorage.setItem('jualin_email_history', JSON.stringify(nextHistory));
      } catch {
        // Abaikan jika localStorage penuh
      }

      if (res.user) {
        api.setUser(res.user);
        if (onLoginSuccess) {
          onLoginSuccess(res.user);
        }
      }

      onNavigate('/');
    } catch (err: any) {
      const msg = err?.data?.message || 'Email atau password yang Anda masukkan salah.';
      setErrorMsg(msg);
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
        <div className="mb-8">
          <h1 className="font-display font-bold text-3xl text-[#0B0B0C] tracking-tight">
            Masuk ke Jualin
          </h1>
          <p className="text-sm text-[#0B0B0C]/65 mt-1.5">
            Platform jual beli kebutuhan kuliah antar mahasiswa se-Indonesia.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-[#FFF1F2] border border-[#E11D48]/40 rounded-sm text-xs font-medium text-[#9F1239] mb-5">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
              Alamat Email
            </label>
            <input
              type="email"
              name="email"
              autoComplete="email"
              list="login-email-history"
              placeholder="nama@gmail.com atau nama@kampus.ac.id"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] focus:bg-white transition-colors"
            />
            <datalist id="login-email-history">
              {emailHistory.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 pl-3.5 pr-11 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] focus:bg-white transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0B0B0C]/55 hover:text-[#0B0B0C] cursor-pointer"
                aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => onNavigate('/forgot-password')}
              className="font-mono text-xs font-semibold text-[#5E369C] hover:underline underline-offset-4 cursor-pointer"
            >
              Lupa Password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 mt-2 bg-[#0B0B0C] text-[#E1BEEF] font-semibold text-sm rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Memproses...' : 'Masuk Sekarang →'}
          </button>
        </form>

        <p className="text-center text-xs text-[#0B0B0C]/65 mt-8 pt-6 border-t border-[#0B0B0C]/15">
          Belum memiliki akun?{' '}
          <button
            type="button"
            onClick={() => onNavigate('/register')}
            className="text-[#5E369C] hover:underline underline-offset-4 font-bold cursor-pointer"
          >
            Daftar Mahasiswa
          </button>
        </p>
      </motion.div>
    </div>
  );
};
