import React from 'react';
import { Button, CustomDropdown } from '../../components/ui';
import { SearchLg, ChevronLeft, ChevronRight, SlashCircle01, CheckCircle } from '@untitledui/icons';

interface ListingsTabProps {
  listings: any[];
  loading: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  status: string;
  onStatusChange: (val: string) => void;
  type: string;
  onTypeChange: (val: string) => void;
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onModerate: (id: number, action: 'suspend' | 'restore' | 'delete') => void;
}

export const ListingsTab: React.FC<ListingsTabProps> = ({
  listings,
  loading,
  search,
  onSearchChange,
  status,
  onStatusChange,
  type,
  onTypeChange,
  page,
  totalPages,
  totalItems,
  onPageChange,
  onModerate,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#0B0B0C]/15">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#5E369C] font-bold block mb-1">
            Superadmin / Moderasi
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0C]">
            Moderasi Produk &amp; Jasa
          </h1>
          <p className="text-xs text-[#0B0B0C]/65 mt-1">
            Audit seluruh iklan tayang, penangguhan iklan pelanggaran, dan pemulihan status
          </p>
        </div>
        <span className="font-mono text-xs text-[#0B0B0C]/70 bg-white px-3 py-1.5 rounded-sm border border-[#0B0B0C]/20">
          Total: <strong className="text-[#0B0B0C]">{totalItems}</strong> iklan
        </span>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <SearchLg className="w-4 h-4 absolute left-3.5 top-3 text-[#0B0B0C]/50" />
          <input
            type="text"
            placeholder="Cari judul iklan, deskripsi, atau penjual..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white rounded-sm border border-[#0B0B0C]/25 text-xs font-semibold text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] transition-colors"
          />
        </div>

        <div className="w-48">
          <CustomDropdown
            value={status}
            onChange={onStatusChange}
            options={[
              { value: 'all', label: 'Semua Status' },
              { value: 'active', label: 'Aktif' },
              { value: 'suspended', label: 'Ditangguhkan (Takedown)' },
              { value: 'sold', label: 'Terjual' },
            ]}
          />
        </div>

        <div className="w-44">
          <CustomDropdown
            value={type}
            onChange={onTypeChange}
            options={[
              { value: 'all', label: 'Semua Jenis' },
              { value: 'product', label: 'Barang Fisik' },
              { value: 'service', label: 'Jasa / Freelance' },
            ]}
          />
        </div>
      </div>

      {/* Tabel Moderasi Listing */}
      <div className="bg-white rounded-sm border border-[#0B0B0C]/25 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center font-mono text-xs text-[#0B0B0C]/60">Memuat daftar iklan...</div>
        ) : listings.length === 0 ? (
          <div className="p-12 text-center font-mono text-xs text-[#0B0B0C]/60">Tidak ada iklan yang sesuai kriteria pencarian.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0B0B0C] text-[#F4F4F0] font-mono text-[11px] uppercase tracking-wider border-b border-[#0B0B0C]">
                <tr>
                  <th className="p-3.5 pl-5">Produk / Jasa</th>
                  <th className="p-3.5">Kategori &amp; Tipe</th>
                  <th className="p-3.5">Harga</th>
                  <th className="p-3.5">Penjual &amp; Kampus</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 pr-5 text-right">Aksi Moderasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0B0B0C]/15">
                {listings.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F4F4F0]/70 transition-colors">
                    <td className="p-3.5 pl-5 max-w-xs">
                      <p className="font-display font-bold text-[#0B0B0C] truncate">{item.name}</p>
                      <p className="text-[11px] text-[#0B0B0C]/65 line-clamp-1">{item.description}</p>
                    </td>
                    <td className="p-3.5">
                      <span className="font-semibold text-[#0B0B0C]">{item.category?.name || 'Umum'}</span>
                      <span className="block font-mono text-[10px] text-[#0B0B0C]/55 uppercase">{item.listing_type}</span>
                    </td>
                    <td className="p-3.5 font-mono font-bold text-[#5E369C]">
                      Rp {Number(item.price).toLocaleString('id-ID')}
                    </td>
                    <td className="p-3.5">
                      <p className="font-semibold text-[#0B0B0C]">{item.seller?.name}</p>
                      <p className="font-mono text-[10px] text-[#0B0B0C]/60">{item.seller?.profile?.university?.name || '-'}</p>
                    </td>
                    <td className="p-3.5">
                      <span className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-xs border ${
                        item.status === 'active'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : item.status === 'suspended'
                          ? 'bg-rose-50 text-rose-800 border-rose-300'
                          : 'bg-[#F4F4F0] text-[#0B0B0C]/70 border-[#0B0B0C]/20'
                      }`}>
                        {item.status === 'active' ? 'Aktif' : item.status === 'suspended' ? 'Ditangguhkan' : 'Terjual'}
                      </span>
                    </td>
                    <td className="p-3.5 pr-5 text-right whitespace-nowrap">
                      {item.status === 'active' ? (
                        <button
                          type="button"
                          onClick={() => onModerate(item.id, 'suspend')}
                          className="px-3 py-1.5 font-mono text-[11px] font-bold uppercase text-rose-700 bg-rose-50 hover:bg-rose-600 hover:text-white border border-rose-300 rounded-sm transition-colors inline-flex items-center gap-1 cursor-pointer"
                          title="Takedown Iklan"
                        >
                          <SlashCircle01 className="w-3 h-3" /> Takedown
                        </button>
                      ) : item.status === 'suspended' ? (
                        <button
                          type="button"
                          onClick={() => onModerate(item.id, 'restore')}
                          className="px-3 py-1.5 font-mono text-[11px] font-bold uppercase text-emerald-700 bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-300 rounded-sm transition-colors inline-flex items-center gap-1 cursor-pointer"
                          title="Pulihkan Iklan"
                        >
                          <CheckCircle className="w-3 h-3" /> Pulihkan
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Moderasi Listing */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-[#0B0B0C]/15 bg-[#F4F4F0]/50 flex items-center justify-between font-mono text-xs">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(Math.max(1, page - 1))}
              className="px-3 py-1.5 bg-white border border-[#0B0B0C]/25 rounded-sm font-bold text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#E1BEEF] disabled:opacity-40 transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <span className="text-[#0B0B0C]/70">Halaman {page} dari {totalPages}</span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              className="px-3 py-1.5 bg-white border border-[#0B0B0C]/25 rounded-sm font-bold text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#E1BEEF] disabled:opacity-40 transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
