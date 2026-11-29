import React from 'react';
import { Input, Textarea } from '../../components/ui';

interface SettingsTabProps {
  name: string;
  onNameChange: (val: string) => void;
  whatsappNumber: string;
  onWhatsappNumberChange: (val: string) => void;
  city: string;
  onCityChange: (val: string) => void;
  bio: string;
  onBioChange: (val: string) => void;
  savingProfile: boolean;
  profileMsg: { type: 'success' | 'error'; text: string } | null;
  onSaveProfile: (e: React.FormEvent) => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  name,
  onNameChange,
  whatsappNumber,
  onWhatsappNumberChange,
  city,
  onCityChange,
  bio,
  onBioChange,
  savingProfile,
  profileMsg,
  onSaveProfile,
}) => {
  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-[#0B0B0C]/15">
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#5E369C] font-bold block mb-1">
          Seller Hub / Pengaturan
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0C]">
          Pengaturan Profil Seller
        </h1>
        <p className="text-xs text-[#0B0B0C]/65 mt-1">
          Nomor WhatsApp ini otomatis terpasang pada tombol Hubungi WA di setiap produk Anda
        </p>
      </div>

      {profileMsg && (
        <div className={`p-4 rounded-sm font-mono text-xs font-semibold border ${
          profileMsg.type === 'success'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
            : 'bg-rose-50 text-rose-800 border-rose-300'
        }`}>
          {profileMsg.text}
        </div>
      )}

      <div className="bg-white p-6 sm:p-8 rounded-sm border border-[#0B0B0C]/25">
        <form onSubmit={onSaveProfile} className="space-y-5 max-w-xl">
          <Input
            label="Nama Penjual / Toko"
            type="text"
            required
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
          />

          <Input
            label="Nomor WhatsApp Pembeli (Wajib Aktif)"
            type="text"
            placeholder="081234567890"
            required
            value={whatsappNumber}
            onChange={(e) => onWhatsappNumberChange(e.target.value)}
          />

          <Input
            label="Lokasi Kampus / Kota"
            type="text"
            placeholder="Depok / Bandung / Yogyakarta"
            value={city}
            onChange={(e) => onCityChange(e.target.value)}
          />

          <Textarea
            label="Deskripsi Toko / Bio Singkat"
            placeholder="Contoh: Mahasiswa ITB. Menjual buku kalkulus, diktat kuliah, dan alat laboratorium."
            rows={3}
            value={bio}
            onChange={(e) => onBioChange(e.target.value)}
          />

          <div className="pt-3">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white font-mono text-xs font-bold uppercase rounded-sm border border-[#0B0B0C] transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
