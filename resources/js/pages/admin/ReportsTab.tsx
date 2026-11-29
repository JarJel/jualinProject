import React from 'react';
import { Button, CustomDropdown } from '../../components/ui';
import { ChevronLeft, ChevronRight, SlashCircle01 } from '@untitledui/icons';

interface ReportsTabProps {
  reports: any[];
  loading: boolean;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onResolveReport: (reportId: number, action: 'takedown_and_resolve' | 'suspend_seller' | 'dismiss') => void;
}

const REPORT_CATEGORY_LABELS: Record<string, string> = {
  fraud_scam: 'Penipuan / Scam',
  prohibited_item: 'Barang Terlarang / Ilegal',
  academic_dishonesty: 'Kecurangan Akademik (Joki Skripsi/Tugas)',
  fake_price_spam: 'Harga Palsu / Spam Iklan',
  inappropriate_content: 'Konten Tidak Pantas / Asusila',
  other: 'Pelanggaran Lainnya',
};

export const ReportsTab: React.FC<ReportsTabProps> = ({
  reports,
  loading,
  statusFilter,
  onStatusFilterChange,
  page,
  totalPages,
  totalItems,
  onPageChange,
  onResolveReport,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#0B0B0C]/15">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#5E369C] font-bold block mb-1">
            Superadmin / Laporan
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0C]">
            Laporan Komunitas Mahasiswa
          </h1>
          <p className="text-xs text-[#0B0B0C]/65 mt-1">
            Tindak lanjuti pelaporan iklan bermasalah, indikasi penipuan, joki tugas, atau barang terlarang
          </p>
        </div>
        <span className="font-mono text-xs text-[#0B0B0C]/70 bg-white px-3 py-1.5 rounded-sm border border-[#0B0B0C]/20">
          Total: <strong className="text-[#0B0B0C]">{totalItems}</strong> laporan
        </span>
      </div>

      {/* Filter Status Laporan */}
      <div className="flex gap-3">
        <div className="w-56">
          <CustomDropdown
            value={statusFilter}
            onChange={onStatusFilterChange}
            options={[
              { value: 'all', label: 'Semua Status Laporan' },
              { value: 'pending', label: 'Menunggu Ditinjau' },
              { value: 'resolved', label: 'Selesai (Di-takedown)' },
              { value: 'dismissed', label: 'Ditolak / Diabaikan' },
            ]}
          />
        </div>
      </div>

      {/* Tabel Laporan */}
      <div className="bg-white rounded-sm border border-[#0B0B0C]/25 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center font-mono text-xs text-[#0B0B0C]/60">Memuat data laporan...</div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center font-mono text-xs text-[#0B0B0C]/60">Tidak ada laporan dengan status ini.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0B0B0C] text-[#F4F4F0] font-mono text-[11px] uppercase tracking-wider border-b border-[#0B0B0C]">
                <tr>
                  <th className="p-3.5 pl-5">Iklan Terlapor</th>
                  <th className="p-3.5">Pelapor &amp; Tanggal</th>
                  <th className="p-3.5">Kategori Pelanggaran</th>
                  <th className="p-3.5">Deskripsi / Bukti Masalah</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 pr-5 text-right">Tindakan Cepat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0B0B0C]/15">
                {reports.map((rep) => {
                  const product = rep.product;
                  const reporter = rep.reporter;
                  return (
                    <tr key={rep.id} className="hover:bg-[#F4F4F0]/70 transition-colors">
                      <td className="p-3.5 pl-5 max-w-xs">
                        {product ? (
                          <>
                            <p className="font-display font-bold text-[#0B0B0C] truncate">{product.name}</p>
                            <p className="font-mono text-[11px] text-[#0B0B0C]/65 mt-0.5">
                              Penjual: <strong>{product.seller?.name || '-'}</strong>
                            </p>
                            <span className={`inline-block font-mono text-[10px] px-1.5 py-0.5 rounded-xs font-semibold mt-1 uppercase border ${
                              product.status === 'active'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                : 'bg-rose-50 text-rose-800 border-rose-300'
                            }`}>
                              Status: {product.status}
                            </span>
                          </>
                        ) : (
                          <span className="font-mono text-[#0B0B0C]/50 italic">Iklan telah dihapus</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <p className="font-semibold text-[#0B0B0C]">{reporter?.name || 'Anonim'}</p>
                        <p className="font-mono text-[11px] text-[#0B0B0C]/60">{reporter?.email}</p>
                        <p className="font-mono text-[10px] text-[#0B0B0C]/55 mt-0.5">
                          {new Date(rep.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </td>
                      <td className="p-3.5">
                        <span className="inline-block px-2 py-0.5 font-mono text-[10px] font-bold uppercase rounded-xs bg-rose-50 text-rose-800 border border-rose-300">
                          {REPORT_CATEGORY_LABELS[rep.report_category] || rep.report_category}
                        </span>
                      </td>
                      <td className="p-3.5 max-w-sm">
                        <p className="text-xs text-[#0B0B0C] bg-[#F4F4F0] p-2.5 rounded-sm border border-[#0B0B0C]/15">
                          {rep.description || 'Tidak ada keterangan tambahan.'}
                        </p>
                      </td>
                      <td className="p-3.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          rep.status === 'pending'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : rep.status === 'resolved'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {rep.status === 'pending' ? 'Perlu Review' : rep.status === 'resolved' ? 'Selesai' : 'Ditolak'}
                        </span>
                      </td>
                      <td className="p-3.5 pr-5 text-right whitespace-nowrap">
                        {rep.status === 'pending' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onResolveReport(rep.id, 'takedown_and_resolve')}
                              className="px-2 py-1 text-[11px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1 inline-flex"
                              title="Takedown Iklan Saja"
                            >
                              <SlashCircle01 className="w-3 h-3" /> Takedown
                            </button>
                            <button
                              type="button"
                              onClick={() => onResolveReport(rep.id, 'suspend_seller')}
                              className="px-2 py-1 text-[11px] font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors"
                              title="Takedown Iklan dan Suspend Akun Penjual"
                            >
                              Suspend Seller
                            </button>
                            <button
                              type="button"
                              onClick={() => onResolveReport(rep.id, 'dismiss')}
                              className="px-2 py-1 text-[11px] font-semibold text-[#6E5D85] hover:bg-gray-100 rounded-lg transition-colors"
                              title="Tolak laporan"
                            >
                              Tolak
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#8A7A9E] font-medium">Telah diproses</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Laporan */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-[#EAE2F2] flex items-center justify-between text-xs">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(Math.max(1, page - 1))}
            >
              <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Prev
            </Button>
            <span className="text-[#6E5D85]">Halaman {page} dari {totalPages}</span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            >
              Next <ChevronRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
