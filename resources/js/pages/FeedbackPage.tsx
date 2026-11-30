import React, { useState } from 'react';
import { CustomDropdown } from '../components/ui';
import api from '../api/client';

interface FeedbackPageProps {
  onNavigate: (path: string) => void;
}

export const FeedbackPage: React.FC<FeedbackPageProps> = ({ onNavigate }) => {
  const [category, setCategory] = useState<'saran' | 'bug' | 'lainnya'>('saran');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    try {
      setSubmitting(true);
      const res = await api.post<{ message: string }>('/feedback', {
        category,
        message,
      });
      setStatusMsg({
        type: 'success',
        text: res?.message || 'Terima kasih! Feedback anonim Anda telah masuk ke tim peninjau Jualin.',
      });
      setMessage('');
    } catch (err: any) {
      setStatusMsg({
        type: 'error',
        text: err?.data?.message || 'Gagal mengirim feedback. Silakan coba lagi.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-[calc(100vh-76px)] bg-[#F4F4F0] text-[#0B0B0C] py-10 sm:py-14 px-5 sm:px-8"
      style={{
        backgroundSize: '40px 40px',
        backgroundImage:
          'linear-gradient(to right, rgba(11, 11, 12, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 11, 12, 0.05) 1px, transparent 1px)',
      }}
    >
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="pb-6 border-b border-[#0B0B0C]/15">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="font-mono text-xs font-bold uppercase text-[#5E369C] hover:text-[#0B0B0C] flex items-center gap-1.5 transition-colors mb-4 cursor-pointer"
          >
            &larr; Kembali ke Katalog
          </button>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-[11px] uppercase tracking-wider rounded-sm mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>100% Anonim</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0C] tracking-tight">
            Feedback &amp; Saran
          </h1>
          <p className="text-sm text-[#0B0B0C]/65 mt-2">
            Sampaikan ide fitur, kritik, atau laporan kendala secara anonim. Identitas Anda tidak dicatat dan pesan langsung masuk ke dashboard peninjau Superadmin.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-sm border border-[#0B0B0C] shadow-[6px_6px_0px_0px_#5E369C]">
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <CustomDropdown
              label="Kategori Masukan"
              required
              value={category}
              onChange={(val) => setCategory(val as 'saran' | 'bug' | 'lainnya')}
              options={[
                { value: 'saran', label: 'Saran Fitur / Peningkatan' },
                { value: 'bug', label: 'Laporan Bug / Kendala Teknis' },
                { value: 'lainnya', label: 'Masukan Lainnya' },
              ]}
            />

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                Pesan / Saran Anonim *
              </label>
              <textarea
                rows={5}
                required
                minLength={10}
                placeholder="Tuliskan feedback atau saran Anda secara detail (minimal 10 karakter)..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] focus:bg-white transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-7 py-3 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-xs font-bold uppercase rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Mengirim...' : 'Kirim Feedback Anonim →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
