import React, { useState, useEffect } from 'react';
import { SearchableCombobox } from '../components/ui';
import api from '../api/client';
import { University } from '../types';

interface VerificationData {
  status: 'verified' | 'pending' | 'rejected' | 'unverified';
  verification_type: 'campus_email' | 'student_card';
  is_campus_email: boolean;
  email_verified_at: string | null;
  latest_submission?: {
    id: number;
    status: string;
    submitted_at: string;
    reviewed_at?: string;
    rejection_reason?: string;
  };
}

interface VerificationPageProps {
  onNavigate: (path: string) => void;
}

export const VerificationStatus: React.FC<VerificationPageProps> = ({ onNavigate }) => {
  const [data, setData] = useState<VerificationData | null>(null);
  const [universities, setUniversities] = useState<University[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states untuk upload KTM
  const [ktmFile, setKtmFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [studentNumber, setStudentNumber] = useState('');
  const [universityId, setUniversityId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const res = await api.get<VerificationData>('/verification/status');
      setData(res);
    } catch {
      onNavigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const fetchUniversities = async () => {
    try {
      const res = await api.get<{ universities: University[] }>('/universities');
      setUniversities(res.universities);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStatus();
    fetchUniversities();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setKtmFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ktmFile) {
      setMessage({ type: 'error', text: 'Harap pilih file foto KTM terlebih dahulu.' });
      return;
    }

    try {
      setSubmitting(true);
      setMessage(null);

      const formData = new FormData();
      formData.append('ktm_image', ktmFile);
      if (studentNumber) formData.append('student_number', studentNumber);
      if (universityId) formData.append('university_id', universityId);

      await api.post('/verification/submit-ktm', formData);
      setMessage({ type: 'success', text: 'Foto KTM berhasil diunggah! Mohon menunggu review admin.' });
      fetchStatus();
    } catch (err: any) {
      const errMsg = err?.data?.message || 'Gagal mengunggah foto KTM.';
      setMessage({ type: 'error', text: errMsg });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-10 text-center">
        <div className="animate-spin w-7 h-7 border-3 border-[#0B0B0C] border-t-transparent rounded-full mx-auto mb-3" />
        <p className="font-mono text-xs text-[#0B0B0C]/60">Memuat data verifikasi mahasiswa...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {message && (
        <div
          className={`p-3.5 rounded-sm border text-xs font-medium ${
            message.type === 'success'
              ? 'bg-[#ECFDF5] border-[#10B981]/40 text-[#065F46]'
              : 'bg-[#FFF1F2] border-[#E11D48]/40 text-[#9F1239]'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* 1. KONDISI SUDAH TERVERIFIKASI */}
      {data?.status === 'verified' && (
        <div className="p-6 bg-[#ECFDF5] border border-[#10B981] rounded-sm">
          <span className="inline-block font-mono text-[10px] uppercase font-bold px-2 py-0.5 bg-[#065F46] text-white rounded-xs mb-3">
            Mahasiswa Terverifikasi
          </span>
          <h3 className="font-display text-xl font-bold text-[#0B0B0C]">Identitas Anda Telah Aktif</h3>
          <p className="text-xs text-[#065F46] mt-1.5 leading-relaxed">
            {data.is_campus_email
              ? 'Akun Anda diverifikasi otomatis melalui email domain institusi resmi kampus Anda.'
              : 'Dokumen Kartu Tanda Mahasiswa (KTM) Anda telah disetujui oleh tim verifikator Jualin.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/activation')}
            className="mt-5 px-5 py-2.5 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-xs font-bold uppercase rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors cursor-pointer"
          >
            Lanjut Aktivasi Seller (Rp 1.000) &rarr;
          </button>
        </div>
      )}

      {/* 2. KONDISI PENDING REVIEW */}
      {data?.status === 'pending' && (
        <div className="p-6 bg-[#FFFBEB] border border-[#F59E0B] rounded-sm">
          <span className="inline-block font-mono text-[10px] uppercase font-bold px-2 py-0.5 bg-[#92400E] text-white rounded-xs mb-3">
            Menunggu Peninjauan
          </span>
          <h3 className="font-display text-xl font-bold text-[#0B0B0C]">
            Dokumen KTM Sedang Ditinjau Admin
          </h3>
          <p className="text-xs text-[#92400E] mt-1.5 leading-relaxed">
            Dokumen Anda dikirim pada{' '}
            {new Date(data.latest_submission?.submitted_at || '').toLocaleDateString('id-ID')}. Verifikasi
            manual biasanya memerlukan waktu 1x24 jam.
          </p>
        </div>
      )}

      {/* 3. KONDISI UNVERIFIED / DITOLAK: FORM UPLOAD KTM */}
      {(data?.status === 'unverified' || data?.status === 'rejected') && (
        <div className="space-y-5">
          {data.status === 'rejected' && (
            <div className="p-4 bg-[#FFF1F2] border border-[#E11D48]/40 rounded-sm">
              <p className="font-mono text-xs font-bold text-[#E11D48]">Pengajuan Sebelumnya Ditolak:</p>
              <p className="text-xs text-[#9F1239] mt-0.5">{data.latest_submission?.rejection_reason}</p>
              <p className="text-xs text-[#0B0B0C]/65 mt-1 font-semibold">
                Silakan unggah kembali foto KTM yang lebih jelas.
              </p>
            </div>
          )}

          <div className="p-4 bg-[#F4F4F0] border border-[#0B0B0C]/15 rounded-sm">
            <h3 className="font-display font-bold text-base text-[#0B0B0C]">
              Unggah Kartu Tanda Mahasiswa (KTM)
            </h3>
            <p className="text-xs text-[#0B0B0C]/65 mt-1 leading-relaxed">
              Karena Anda mendaftar menggunakan email pribadi, Anda dapat mengunggah foto asli KTM untuk
              mendapatkan lencana mahasiswa terverifikasi. Berkas disimpan pada penyimpanan privat terenkripsi.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                  Pilih Universitas Anda
                </label>
                <SearchableCombobox
                  value={universityId}
                  onChange={setUniversityId}
                  options={universities.map((u) => ({
                    value: String(u.id),
                    label: `${u.name} (${u.city})`,
                  }))}
                  placeholder="-- Pilih Universitas Asal --"
                  allowCustom={false}
                />
              </div>

              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                  Nomor Induk Mahasiswa (NIM)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: 2106751234"
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm font-mono text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                Foto / Scan KTM Asli (Maks 3 MB)
              </label>
              <input
                type="file"
                accept="image/png, image/jpeg, image/jpg, image/webp"
                onChange={handleFileChange}
                className="w-full text-xs font-mono text-[#0B0B0C]/70 file:mr-4 file:py-2.5 file:px-4 file:rounded-sm file:border file:border-[#0B0B0C] file:text-xs file:font-bold file:bg-[#F4F4F0] file:text-[#0B0B0C] hover:file:bg-[#0B0B0C] hover:file:text-white cursor-pointer"
              />
            </div>

            {previewUrl && (
              <div className="p-3 bg-[#F4F4F0] border border-[#0B0B0C]/20 rounded-sm text-center">
                <p className="font-mono text-[11px] font-bold text-[#0B0B0C]/65 mb-2 uppercase">
                  Pratinjau Foto KTM
                </p>
                <img
                  src={previewUrl}
                  alt="Preview KTM"
                  className="max-h-48 mx-auto rounded-sm object-contain border border-[#0B0B0C]/15 bg-white"
                />
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-xs font-bold uppercase rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Mengunggah...' : 'Ajukan Verifikasi Mahasiswa →'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
