import React from 'react';
import { Button, CustomDropdown } from '../../components/ui';
import { SearchLg, ChevronLeft, ChevronRight, Check, XClose, FileCheck02 } from '@untitledui/icons';

interface SellerVerificationTabProps {
  activations: any[];
  loading: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onReview: (id: number, action: 'approve' | 'reject') => void;
  submittingReview: boolean;
  selectedProofUrl: string | null;
  onSelectProofUrl: (url: string | null) => void;
  rejectionModalId: number | null;
  onOpenRejectionModal: (id: number | null) => void;
  rejectionReason: string;
  onRejectionReasonChange: (val: string) => void;
}

export const SellerVerificationTab: React.FC<SellerVerificationTabProps> = ({
  activations,
  loading,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  page,
  totalPages,
  totalItems,
  onPageChange,
  onReview,
  submittingReview,
  selectedProofUrl,
  onSelectProofUrl,
  rejectionModalId,
  onOpenRejectionModal,
  rejectionReason,
  onRejectionReasonChange,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#0B0B0C]/15">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#5E369C] font-bold block mb-1">
            Superadmin / Verifikasi
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0C]">
            Verifikasi Registrasi Seller
          </h1>
          <p className="text-xs text-[#0B0B0C]/65 mt-1">
            Tinjau dan validasi bukti transfer aktivasi penjual (QRIS Rp1.000 seumur hidup) untuk upgrade role mahasiswa menjadi seller
          </p>
        </div>
        <span className="font-mono text-xs text-[#0B0B0C]/70 bg-white px-3 py-1.5 rounded-sm border border-[#0B0B0C]/20">
          Total: <strong className="text-[#0B0B0C]">{totalItems}</strong> pengajuan
        </span>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <SearchLg className="w-4 h-4 absolute left-3.5 top-3 text-[#0B0B0C]/50" />
          <input
            type="text"
            placeholder="Cari nomor invoice, nama pengirim, atau nama/email mahasiswa..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white rounded-sm border border-[#0B0B0C]/25 text-xs font-semibold text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] transition-colors"
          />
        </div>

        <div className="w-48">
          <CustomDropdown
            value={statusFilter}
            onChange={onStatusFilterChange}
            options={[
              { value: 'all', label: 'Semua Status' },
              { value: 'pending', label: 'Menunggu Verifikasi' },
              { value: 'approved', label: 'Disetujui (Aktif)' },
              { value: 'rejected', label: 'Ditolak' },
            ]}
          />
        </div>
      </div>

      {/* Tabel Pengajuan Aktivasi Seller */}
      <div className="bg-white rounded-sm border border-[#0B0B0C]/25 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center font-mono text-xs text-[#0B0B0C]/60">Memuat data pengajuan aktivasi seller...</div>
        ) : activations.length === 0 ? (
          <div className="p-12 text-center font-mono text-xs text-[#0B0B0C]/60">Tidak ada pengajuan aktivasi seller yang sesuai kriteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0B0B0C] text-[#F4F4F0] font-mono text-[11px] uppercase tracking-wider border-b border-[#0B0B0C]">
                <tr>
                  <th className="p-3.5 pl-5">Invoice &amp; Tanggal</th>
                  <th className="p-3.5">Mahasiswa &amp; Kampus</th>
                  <th className="p-3.5">Pengirim &amp; Metode</th>
                  <th className="p-3.5">Nominal</th>
                  <th className="p-3.5">Bukti Transfer</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 pr-5 text-right">Aksi Verifikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0B0B0C]/15">
                {activations.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F4F4F0]/70 transition-colors">
                    <td className="p-3.5 pl-5">
                      <p className="font-bold text-[#0B0B0C] font-mono">{item.invoice_number}</p>
                      <p className="font-mono text-[10px] text-[#0B0B0C]/55 mt-0.5">
                        {new Date(item.submitted_at || item.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </td>

                    <td className="p-3.5">
                      <p className="font-display font-bold text-[#0B0B0C]">{item.user?.name || '-'}</p>
                      <p className="font-mono text-[11px] text-[#0B0B0C]/60">{item.user?.email || '-'}</p>
                      <span className="font-mono text-[10px] text-[#0B0B0C]/55">
                        {item.user?.profile?.university?.name || 'Umum'}
                      </span>
                    </td>

                    <td className="p-3.5">
                      <p className="font-semibold text-[#0B0B0C]">{item.sender_name || '-'}</p>
                      <span className="inline-block font-mono text-[10px] uppercase font-bold text-[#5E369C] bg-[#F4F4F0] px-1.5 py-0.5 rounded-xs border border-[#0B0B0C]/20 mt-0.5">
                        {item.payment_method || 'QRIS'}
                      </span>
                    </td>

                    <td className="p-3.5 font-mono font-bold text-[#5E369C]">
                      Rp {Number(item.amount).toLocaleString('id-ID')}
                    </td>

                    <td className="p-3.5">
                      {item.payment_proof_path ? (
                        <button
                          type="button"
                          onClick={() =>
                            onSelectProofUrl(
                              (item as any).payment_proof_url ||
                                (item.payment_proof_path.startsWith('http')
                                  ? item.payment_proof_path
                                  : `/storage/${item.payment_proof_path}`)
                            )
                          }
                          className="text-[11px] font-bold text-[#5E369C] hover:underline flex items-center gap-1"
                        >
                          <FileCheck02 className="w-3.5 h-3.5" /> Lihat Bukti
                        </button>
                      ) : (
                        <span className="text-[10px] text-[#8A7A9E] italic">Simulasi / Otomatis</span>
                      )}
                    </td>

                    <td className="p-3.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.payment_status === 'approved'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : item.payment_status === 'pending'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {item.payment_status === 'approved' ? 'Disetujui' : item.payment_status === 'pending' ? 'Pending' : 'Ditolak'}
                      </span>
                    </td>

                    <td className="p-3.5 pr-5 text-right whitespace-nowrap">
                      {item.payment_status === 'pending' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onReview(item.id, 'approve')}
                            disabled={submittingReview}
                            className="px-2.5 py-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1 shadow-xs"
                            title="Setujui dan aktifkan seller"
                          >
                            <Check className="w-3 h-3" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onOpenRejectionModal(item.id);
                              onRejectionReasonChange('');
                            }}
                            disabled={submittingReview}
                            className="px-2.5 py-1 text-[11px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors"
                            title="Tolak pembayaran"
                          >
                            Tolak
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-[#8A7A9E] font-medium">Selesai diverifikasi</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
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

      {/* Modal Preview Bukti Pembayaran */}
      {selectedProofUrl && (
        <div className="fixed inset-0 z-50 bg-[#0B0B0C]/70 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-sm max-w-lg w-full overflow-hidden border border-[#0B0B0C] shadow-[6px_6px_0px_0px_#0B0B0C] flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-[#0B0B0C]/15 flex items-center justify-between">
              <h4 className="font-display text-sm font-bold text-[#0B0B0C]">Bukti Pembayaran QRIS</h4>
              <button
                type="button"
                onClick={() => onSelectProofUrl(null)}
                className="p-1 rounded-sm text-[#0B0B0C]/60 hover:text-[#0B0B0C] hover:bg-[#F4F4F0] cursor-pointer"
              >
                <XClose className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex flex-col items-center justify-center bg-[#F4F4F0] min-h-[200px]">
              <img
                src={selectedProofUrl}
                alt="Bukti Transfer"
                className="max-h-[70vh] rounded-sm object-contain border border-[#0B0B0C]/20"
                onError={(e) => {
                  const img = e.target as HTMLImageElement;
                  img.style.display = 'none';
                  const fallback = img.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'block';
                }}
              />
              <div style={{ display: 'none' }} className="text-center p-4 font-mono text-xs text-rose-700">
                Gambar bukti transfer tidak ditemukan di server ({selectedProofUrl}).
              </div>
            </div>
            <div className="p-3 border-t border-[#0B0B0C]/15 text-right bg-white">
              <button
                type="button"
                onClick={() => onSelectProofUrl(null)}
                className="px-4 py-1.5 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white font-mono text-xs font-bold uppercase rounded-sm border border-[#0B0B0C] transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Alasan Penolakan */}
      {rejectionModalId !== null && (
        <div className="fixed inset-0 z-50 bg-[#1F1235]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#EAE2F2] space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-[#1F1235]">Alasan Penolakan Aktivasi</h4>
              <button
                type="button"
                onClick={() => onOpenRejectionModal(null)}
                className="p-1 rounded-lg text-[#6E5D85] hover:bg-[#FAF7FC]"
              >
                <XClose className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#6E5D85]">
              Tuliskan alasan mengapa bukti transfer tidak dapat diverifikasi (misal nominal tidak sesuai, nama mutasi berbeda, gambar buram).
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => onRejectionReasonChange(e.target.value)}
              placeholder="Contoh: Nominal transfer kurang dari Rp1.000 atau bukti tidak terbaca..."
              className="w-full p-3 rounded-xl border border-[#EAE2F2] text-xs focus:outline-none focus:ring-2 focus:ring-[#5E369C]/20"
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => onOpenRejectionModal(null)}>
                Batal
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={submittingReview}
                onClick={() => onReview(rejectionModalId, 'reject')}
                className="bg-rose-600 hover:bg-rose-700 text-white"
              >
                {submittingReview ? 'Menyimpan...' : 'Tolak Pembayaran'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
