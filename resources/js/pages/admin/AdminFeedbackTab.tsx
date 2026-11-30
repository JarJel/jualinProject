import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from '@untitledui/icons';
import api from '../../api/client';

export interface AdminFeedbackItem {
  id: number;
  category: 'saran' | 'bug' | 'lainnya';
  message: string;
  status: 'unread' | 'reviewed';
  reviewed_at: string | null;
  created_at: string;
}

interface AdminFeedbackTabProps {
  onUnreadCountChange?: (count: number) => void;
}

export const AdminFeedbackTab: React.FC<AdminFeedbackTabProps> = ({ onUnreadCountChange }) => {
  const [feedbacks, setFeedbacks] = useState<AdminFeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'reviewed'>('all');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [kpi, setKpi] = useState({ total: 0, unread: 0, reviewed: 0 });
  const [processingId, setProcessingId] = useState<number | null>(null);

  const fetchFeedbacks = async (filter = statusFilter, targetPage = page) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('page', String(targetPage));
      params.set('per_page', '10');
      if (filter !== 'all') {
        params.set('status', filter);
      }

      const res = await api.get<{
        feedbacks: AdminFeedbackItem[];
        current_page: number;
        last_page: number;
        total_count: number;
        unread_count: number;
        reviewed_count: number;
      }>(`/admin/feedbacks?${params.toString()}`);

      setFeedbacks(res.feedbacks || []);
      setPage(res.current_page || 1);
      setLastPage(res.last_page || 1);
      setKpi({
        total: res.total_count ?? 0,
        unread: res.unread_count ?? 0,
        reviewed: res.reviewed_count ?? 0,
      });

      if (onUnreadCountChange && typeof res.unread_count === 'number') {
        onUnreadCountChange(res.unread_count);
      }
    } catch {
      // Abaikan jika gagal
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks(statusFilter, page);
  }, [statusFilter, page]);

  const handleMarkReviewed = async (id: number) => {
    try {
      setProcessingId(id);
      await api.post(`/admin/feedbacks/${id}/review`);
      await fetchFeedbacks(statusFilter, page);
    } finally {
      setProcessingId(null);
    }
  };

  const categoryLabel = (cat: string) => {
    if (cat === 'saran') return 'Saran Fitur';
    if (cat === 'bug') return 'Laporan Bug';
    return 'Lainnya';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#0B0B0C]/15">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#5E369C] font-bold block mb-1">
            Superadmin / Peninjau
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0C]">
            Feedback &amp; Saran Anonim
          </h1>
          <p className="text-xs text-[#0B0B0C]/65 mt-1">
            Seluruh masukan anonim dari pengguna yang masuk untuk ditinjau.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'unread', label: 'Belum Ditinjau' },
            { id: 'reviewed', label: 'Sudah Ditinjau' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setPage(1);
                setStatusFilter(tab.id as 'all' | 'unread' | 'reviewed');
              }}
              className={`px-3 py-1.5 font-mono text-[11px] font-bold uppercase rounded-sm border transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C]'
                  : 'bg-white text-[#0B0B0C]/70 border-[#0B0B0C]/20 hover:border-[#0B0B0C]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-sm border border-[#0B0B0C]/25">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#0B0B0C]/60 font-bold block mb-1.5">
            Total Feedback Masuk
          </span>
          <span className="font-display text-3xl font-bold text-[#0B0B0C]">{kpi.total}</span>
        </div>
        <div className="p-5 bg-white rounded-sm border border-[#0B0B0C]/25">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#92400E] font-bold block mb-1.5">
            Belum Ditinjau
          </span>
          <span className="font-display text-3xl font-bold text-[#D97706]">{kpi.unread}</span>
        </div>
        <div className="p-5 bg-white rounded-sm border border-[#0B0B0C]/25">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#065F46] font-bold block mb-1.5">
            Sudah Ditinjau
          </span>
          <span className="font-display text-3xl font-bold text-emerald-600">{kpi.reviewed}</span>
        </div>
      </div>

      {loading ? (
        <div className="p-8 bg-white rounded-sm border border-[#0B0B0C]/20 font-mono text-xs text-[#0B0B0C]/60">
          Memuat daftar feedback...
        </div>
      ) : feedbacks.length === 0 ? (
        <div className="p-10 bg-white rounded-sm border border-[#0B0B0C]/20 text-center">
          <p className="font-display font-bold text-sm text-[#0B0B0C]">Belum ada feedback masuk.</p>
          <p className="font-mono text-xs text-[#0B0B0C]/55 mt-1">
            Masukan anonim dari pengguna akan tampil di sini.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {feedbacks.map((item) => (
              <div
                key={item.id}
                className="p-5 bg-white rounded-sm border border-[#0B0B0C]/25 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#FAF7FC] text-[#5E369C] border border-[#5E369C]/30 rounded-xs">
                      {categoryLabel(item.category)}
                    </span>
                    <span
                      className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-xs ${
                        item.status === 'unread'
                          ? 'bg-[#FFFBEB] text-[#92400E] border border-[#F59E0B]/40'
                          : 'bg-[#ECFDF5] text-[#065F46] border border-[#10B981]/40'
                      }`}
                    >
                      {item.status === 'unread' ? 'Baru' : 'Ditinjau'}
                    </span>
                    <span className="font-mono text-[11px] text-[#0B0B0C]/50">
                      {new Date(item.created_at).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <p className="text-sm text-[#0B0B0C] leading-relaxed whitespace-pre-line">
                    {item.message}
                  </p>
                </div>

                {item.status === 'unread' && (
                  <button
                    type="button"
                    disabled={processingId === item.id}
                    onClick={() => handleMarkReviewed(item.id)}
                    className="px-4 py-2 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white font-mono text-[11px] font-bold uppercase rounded-sm transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
                  >
                    {processingId === item.id ? 'Menyimpan...' : 'Tandai Ditinjau'}
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Pagination */}
          {lastPage > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="font-mono text-xs text-[#0B0B0C]/60">
                Halaman <strong className="text-[#0B0B0C]">{page}</strong> dari{' '}
                <strong className="text-[#0B0B0C]">{lastPage}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 bg-white border border-[#0B0B0C]/25 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1 hover:border-[#0B0B0C] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={page >= lastPage}
                  onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                  className="px-3 py-1.5 bg-white border border-[#0B0B0C]/25 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1 hover:border-[#0B0B0C] disabled:opacity-40 cursor-pointer"
                >
                  Berikutnya <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
