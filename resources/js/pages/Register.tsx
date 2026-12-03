import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from '@untitledui/icons';
import { SearchableCombobox } from '../components/ui';
import api from '../api/client';

interface AuthProps {
  onNavigate: (path: string) => void;
  onRegisterSuccess?: (user: any) => void;
}

interface UniversityItem {
  id: number;
  name: string;
}

export const Register: React.FC<AuthProps> = ({ onNavigate, onRegisterSuccess }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const [universityId, setUniversityId] = useState('');
  const [universities, setUniversities] = useState<UniversityItem[]>([]);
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

  // Ambil data universitas aktif untuk dropdown
  useEffect(() => {
    const fetchUniversities = async () => {
      try {
        const res = await api.get<{ universities: UniversityItem[] }>('/universities');
        if (res?.universities) {
          setUniversities(res.universities);
        }
      } catch (err) {
        console.error('Failed to load universities:', err);
      }
    };
    fetchUniversities();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password !== passwordConfirmation) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }

    try {
      setLoading(true);
      const res = await api.post<{ message: string; token: string; user?: any; debug_otp?: string }>('/auth/register', {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
        university_id: universityId || null,
      });

      if (res.token) {
        api.setToken(res.token);
      }
      if (res.user) {
        api.setUser(res.user);
        onRegisterSuccess?.(res.user);
      }

      try {
        const nextHistory = [email, ...emailHistory.filter((e) => e !== email)].slice(0, 5);
        localStorage.setItem('jualin_email_history', JSON.stringify(nextHistory));
      } catch {
        // Abaikan jika localStorage penuh
      }

      sessionStorage.setItem('pending_otp_email', email);
      if (res.debug_otp) {
        sessionStorage.setItem('pending_debug_otp', res.debug_otp);
      }
      onNavigate('/verify-otp');
    } catch (err: any) {
      const msg = err?.data?.message || 'Terjadi kesalahan saat pendaftaran akun.';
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
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-[11px] uppercase tracking-wider rounded-sm mb-4">
            <span>Registrasi Mahasiswa</span>
          </div>
          <h1 className="font-display font-bold text-3xl text-[#0B0B0C] tracking-tight">
            Daftar Akun Jualin
          </h1>
          <p className="text-sm text-[#0B0B0C]/65 mt-1.5">
            Gunakan email apa saja (Gmail, Yahoo, atau Email Kampus).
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
              Nama Lengkap
            </label>
            <input
              type="text"
              placeholder="Nama sesuai tanda pengenal"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
              Alamat Email
            </label>
            <input
              type="email"
              name="email"
              autoComplete="email"
              list="register-email-history"
              placeholder="nama@gmail.com atau nama@kampus.ac.id"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] focus:bg-white transition-colors"
            />
            <datalist id="register-email-history">
              {emailHistory.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
            <p className="font-mono text-[11px] text-[#0B0B0C]/55 mt-1">
              Kode OTP verifikasi akan dikirimkan ke email ini.
            </p>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
              Asal Kampus <span className="font-normal text-[#0B0B0C]/50">(Opsional)</span>
            </label>
            <SearchableCombobox
              value={universityId}
              onChange={setUniversityId}
              options={universities.map((u) => ({ value: String(u.id), label: u.name }))}
              placeholder="Cari atau ketik nama kampus Anda..."
              allowCustom={true}
            />
            <p className="font-mono text-[11px] text-[#0B0B0C]/55 mt-1">
              Pilih dari daftar kampus atau ketik nama kampus Anda.
            </p>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
              Password (Min. 8 Karakter)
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

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
              Konfirmasi Password
            </label>
            <div className="relative">
              <input
                type={showPasswordConfirmation ? 'text' : 'password'}
                placeholder="••••••••"
                required
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                className="w-full h-11 pl-3.5 pr-11 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] focus:bg-white transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPasswordConfirmation((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0B0B0C]/55 hover:text-[#0B0B0C] cursor-pointer"
                aria-label={showPasswordConfirmation ? 'Sembunyikan konfirmasi password' : 'Lihat konfirmasi password'}
              >
                {showPasswordConfirmation ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 mt-2 bg-[#0B0B0C] text-[#E1BEEF] font-semibold text-sm rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Mendaftarkan...' : 'Daftar Sekarang →'}
          </button>
        </form>

        <p className="text-center text-xs text-[#0B0B0C]/65 mt-8 pt-6 border-t border-[#0B0B0C]/15">
          Sudah memiliki akun?{' '}
          <button
            type="button"
            onClick={() => onNavigate('/login')}
            className="text-[#5E369C] hover:underline underline-offset-4 font-bold cursor-pointer"
          >
            Masuk
          </button>
        </p>
      </motion.div>
    </div>
  );
};
