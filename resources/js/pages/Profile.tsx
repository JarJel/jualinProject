import React, { useState, useEffect } from 'react';
import { User01, ShieldTick, ShoppingBag01 } from '@untitledui/icons';
import { VerificationStatus } from './VerificationStatus';
import { PurchaseHistory } from './PurchaseHistory';
import api from '../api/client';
import { User } from '../types';

interface ProfileProps {
  onNavigate: (path: string) => void;
  user: User | null;
  onUserUpdated: (user: User) => void;
}

type ProfileMenu = 'settings' | 'verification' | 'history';

export const Profile: React.FC<ProfileProps> = ({ onNavigate, user, onUserUpdated }) => {
  const [activeMenu, setActiveMenu] = useState<ProfileMenu>('settings');
  const [name, setName] = useState(user?.name || '');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!api.getToken()) {
      onNavigate('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await api.get<{ user: any }>('/user/profile');
        if (res.user) {
          setName(res.user.name);
          if (res.user.profile) {
            setWhatsappNumber(res.user.profile.whatsapp_number || '');
            setCity(res.user.profile.city || '');
            setBio(res.user.profile.bio || '');
          }
          onUserUpdated(res.user);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    try {
      setLoading(true);
      const res = await api.put<{ message: string; user: User }>('/user/profile', {
        name,
        whatsapp_number: whatsappNumber,
        city,
        bio,
      });

      setMsg({ type: 'success', text: 'Profil berhasil diperbarui!' });
      if (res.user) onUserUpdated(res.user);
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.data?.message || 'Gagal menyimpan profil.' });
    } finally {
      setLoading(false);
    }
  };

  const menuItems: Array<{
    id: ProfileMenu;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'settings',
      label: 'Pengaturan Profil',
      subtitle: 'Nama, WhatsApp, kota & bio',
      icon: User01,
    },
    {
      id: 'verification',
      label: 'Verifikasi Mahasiswa',
      subtitle: 'Opsional & lencana kampus',
      icon: ShieldTick,
    },
    {
      id: 'history',
      label: 'Riwayat Pembelian',
      subtitle: 'Catatan transaksi Anda',
      icon: ShoppingBag01,
    },
  ];

  return (
    <div
      className="min-h-[calc(100vh-76px)] bg-[#F4F4F0] text-[#0B0B0C] py-10 px-4 sm:px-6"
      style={{
        backgroundSize: '40px 40px',
        backgroundImage:
          'linear-gradient(to right, rgba(11, 11, 12, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 11, 12, 0.05) 1px, transparent 1px)',
      }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 pb-5 border-b border-[#0B0B0C]/15">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-[11px] uppercase tracking-wider rounded-sm mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5E369C]"></span>
            <span>Akun Mahasiswa</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-[#0B0B0C] tracking-tight">
            Profil Mahasiswa
          </h1>
          <p className="text-sm text-[#0B0B0C]/65 mt-1">
            Kelola identitas akun, informasi kontak jualan, dan verifikasi mahasiswa.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* KOLOM KIRI: Container 1 (Profile) + Container 2 (Menu Profile) */}
          <div className="lg:col-span-4 space-y-6">
            {/* CONTAINER 1: RINGKASAN PROFILE */}
            <div className="bg-white p-6 rounded-sm border border-[#0B0B0C] shadow-[4px_4px_0px_0px_#0B0B0C]">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-sm bg-[#0B0B0C] text-[#E1BEEF] border border-[#0B0B0C] flex items-center justify-center font-display text-2xl font-bold shrink-0">
                  {name ? name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold text-[#0B0B0C] truncate">
                    {name || 'Mahasiswa Jualin'}
                  </h2>
                  <p className="font-mono text-xs text-[#0B0B0C]/65 truncate">{user?.email}</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[#0B0B0C]/15 flex flex-wrap gap-2">
                <span
                  className={`inline-block font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded-xs ${
                    user?.email_verified_at
                      ? 'bg-[#ECFDF5] text-[#065F46] border border-[#10B981]/30'
                      : 'bg-[#FFFBEB] text-[#92400E] border border-[#F59E0B]/30'
                  }`}
                >
                  {user?.email_verified_at ? 'Email Terverifikasi' : 'Belum Verifikasi OTP'}
                </span>
                {city && (
                  <span className="inline-block font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded-xs bg-[#F4F4F0] text-[#0B0B0C] border border-[#0B0B0C]/15">
                    {city}
                  </span>
                )}
              </div>
            </div>

            {/* CONTAINER 2: MENU PROFILE */}
            <div className="bg-white p-4 rounded-sm border border-[#0B0B0C] shadow-[4px_4px_0px_0px_#0B0B0C]">
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#0B0B0C]/55 font-bold px-2 mb-3">
                Menu Profil
              </p>
              <nav className="space-y-2">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeMenu === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveMenu(item.id)}
                      className={`w-full text-left px-3.5 py-3 rounded-sm border transition-all flex items-center gap-3 cursor-pointer ${
                        isActive
                          ? 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C] shadow-[3px_3px_0px_0px_#5E369C]'
                          : 'bg-[#F4F4F0] text-[#0B0B0C] border-[#0B0B0C]/15 hover:border-[#0B0B0C]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#E1BEEF]' : 'text-[#5E369C]'}`} />
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold uppercase truncate">{item.label}</p>
                        <p
                          className={`text-[11px] truncate ${
                            isActive ? 'text-white/70' : 'text-[#0B0B0C]/60'
                          }`}
                        >
                          {item.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* KOLOM KANAN: Container 3 (Konten Halaman dari Menu Container 2) */}
          <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-sm border border-[#0B0B0C] shadow-[6px_6px_0px_0px_#5E369C]">
            {activeMenu === 'settings' && (
              <div>
                <div className="mb-6 pb-4 border-b border-[#0B0B0C]/15">
                  <h2 className="font-display text-2xl font-bold text-[#0B0B0C]">Pengaturan Profil</h2>
                  <p className="text-xs text-[#0B0B0C]/65 mt-1">
                    Perbarui nama, nomor WhatsApp aktif, dan domisili kampus Anda.
                  </p>
                </div>

                {msg && (
                  <div
                    className={`p-3.5 rounded-sm border text-xs font-medium mb-5 ${
                      msg.type === 'success'
                        ? 'bg-[#ECFDF5] border-[#10B981]/40 text-[#065F46]'
                        : 'bg-[#FFF1F2] border-[#E11D48]/40 text-[#9F1239]'
                    }`}
                  >
                    {msg.text}
                  </div>
                )}

                <form onSubmit={handleSave} className="space-y-4">
                  <div>
                    <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      value={name}
                      required
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] focus:bg-white transition-colors"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                        Nomor WhatsApp
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: 081234567890"
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm font-mono text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] focus:bg-white transition-colors"
                      />
                      <p className="font-mono text-[11px] text-[#0B0B0C]/55 mt-1">
                        Digunakan pembeli untuk menghubungi via WA.
                      </p>
                    </div>

                    <div>
                      <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                        Kota / Domisili Kampus
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Bandung / Depok / Sleman"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                      Bio / Tentang Toko
                    </label>
                    <textarea
                      rows={4}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tuliskan deskripsi singkat mengenai Anda atau produk/jasa yang sering Anda tawarkan..."
                      className="w-full p-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] focus:bg-white transition-colors"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-7 py-3 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-xs font-bold uppercase rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {loading ? 'Menyimpan...' : 'Simpan Perubahan →'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeMenu === 'verification' && (
              <div>
                <div className="mb-6 pb-4 border-b border-[#0B0B0C]/15 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#0B0B0C]">
                      Verifikasi Mahasiswa
                    </h2>
                    <p className="text-xs text-[#0B0B0C]/65 mt-1">
                      Pelengkap opsional untuk mendapatkan lencana mahasiswa terverifikasi.
                    </p>
                  </div>
                  <span className="font-mono text-[10px] uppercase font-bold px-2.5 py-1 bg-[#F4F4F0] border border-[#0B0B0C]/20 rounded-xs">
                    Opsional
                  </span>
                </div>
                <VerificationStatus onNavigate={onNavigate} />
              </div>
            )}

            {activeMenu === 'history' && (
              <div>
                <div className="mb-6 pb-4 border-b border-[#0B0B0C]/15">
                  <h2 className="font-display text-2xl font-bold text-[#0B0B0C]">
                    Riwayat Pembelian
                  </h2>
                  <p className="text-xs text-[#0B0B0C]/65 mt-1">
                    Daftar transaksi dan aktivitas pembelian Anda di Jualin.
                  </p>
                </div>
                <PurchaseHistory onNavigate={onNavigate} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
