import React from 'react';
import { Plus, Image01 } from '@untitledui/icons';
import { Product } from '../../types';

interface OverviewTabProps {
  isSellerActive: boolean;
  isPaymentPending: boolean;
  products: Product[];
  quotaInfo?: {
    active_count: number;
    listing_quota: number;
    remaining_quota: number;
    is_full: boolean;
    current_plan?: { name: string } | null;
  } | null;
  boostBalance?: number;
  onNavigate: (path: string) => void;
  onOpenAddModal: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  isSellerActive,
  isPaymentPending,
  products,
  quotaInfo,
  boostBalance = 0,
  onNavigate,
  onOpenAddModal,
}) => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#0B0B0C]/15">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#5E369C] font-bold block mb-1">
            Seller Hub / Ringkasan
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0C]">
            Ringkasan Toko
          </h1>
          <p className="text-xs text-[#0B0B0C]/65 mt-1">
            Performa katalog produk dan interaksi calon pembeli
          </p>
        </div>
        {isSellerActive && (
          <button
            type="button"
            onClick={onOpenAddModal}
            className="px-4 py-2.5 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white font-mono text-xs font-bold uppercase rounded-sm border border-[#0B0B0C] transition-colors inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Pasang Iklan Baru
          </button>
        )}
      </div>

      {!isSellerActive && (
        <div className={`p-5 rounded-sm border text-xs leading-relaxed ${
          isPaymentPending
            ? 'bg-blue-50 border-blue-300 text-blue-950'
            : 'bg-amber-50 border-amber-300 text-amber-950'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-display text-sm font-bold mb-0.5">
                {isPaymentPending ? 'Pembayaran QRIS Sedang Ditinjau Admin' : 'Aktivasi Seller Belum Selesai'}
              </p>
              <p className="opacity-85">
                {isPaymentPending
                  ? 'Tim admin sedang memeriksa mutasi transfer Rp 1.000 Anda. Setelah divalidasi, produk Anda akan langsung tayang di katalog publik.'
                  : 'Selesaikan scan pembayaran simbolis Rp 1.000 untuk memverifikasi akun toko Anda.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/seller/payment')}
              className="px-4 py-2 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white font-mono text-xs font-bold uppercase rounded-sm border border-[#0B0B0C] transition-colors shrink-0 cursor-pointer"
            >
              {isPaymentPending ? 'Cek Bukti' : 'Bayar Sekarang'}
            </button>
          </div>
        </div>
      )}

      {/* Grid Metrik */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-6 bg-white rounded-sm border border-[#0B0B0C]/25">
          <span className="font-mono text-[11px] font-bold uppercase text-[#0B0B0C]/60 block mb-2">Kuota Listing</span>
          <span className="font-display text-3xl font-bold text-[#0B0B0C]">
            {quotaInfo ? `${quotaInfo.active_count}/${quotaInfo.listing_quota}` : products.length}
          </span>
          <span className="font-mono text-[11px] text-[#0B0B0C]/55 block mt-2">
            {quotaInfo ? `Sisa ${quotaInfo.remaining_quota} slot` : 'Item terdaftar'}
          </span>
        </div>

        <div className="p-6 bg-white rounded-sm border border-[#0B0B0C]/25">
          <span className="font-mono text-[11px] font-bold uppercase text-[#0B0B0C]/60 block mb-2">Saldo Boost</span>
          <span className="font-display text-3xl font-bold text-[#5E369C]">{boostBalance}</span>
          <span className="font-mono text-[11px] text-[#0B0B0C]/55 block mt-2">Kredit promosi</span>
        </div>

        <div className="p-6 bg-white rounded-sm border border-[#0B0B0C]/25">
          <span className="font-mono text-[11px] font-bold uppercase text-[#0B0B0C]/60 block mb-2">Klik Chat WA</span>
          <span className="font-display text-3xl font-bold text-emerald-600">
            {products.reduce((sum, p) => sum + Number(p.wa_clicks_count || 0), 0)}
          </span>
          <span className="font-mono text-[11px] text-[#0B0B0C]/55 block mt-2">
            {products.reduce((sum, p) => sum + Number(p.views_count || 0), 0)} tayangan detail
          </span>
        </div>

        <div className="p-6 bg-white rounded-sm border border-[#0B0B0C]/25">
          <span className="font-mono text-[11px] font-bold uppercase text-[#0B0B0C]/60 block mb-2">Potongan Komisi</span>
          <span className="font-display text-3xl font-bold text-[#0B0B0C]">0%</span>
          <span className="font-mono text-[11px] text-[#0B0B0C]/55 block mt-2">Semua laba milik Anda</span>
        </div>
      </div>

      {/* Produk Terbaru */}
      {products.length === 0 ? (
        <div className="p-10 bg-white rounded-sm border border-[#0B0B0C]/25 text-center">
          <h3 className="font-display text-base font-bold text-[#0B0B0C] mb-1">Belum Ada Iklan Aktif</h3>
          <p className="text-xs text-[#0B0B0C]/65 max-w-sm mx-auto mb-5 leading-relaxed">
            Mulai tawarkan buku kuliah bekas, jas lab, atau jasa freelance Anda sekarang.
          </p>
          <button
            type="button"
            disabled={!isSellerActive}
            onClick={onOpenAddModal}
            className="px-4 py-2 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white font-mono text-xs font-bold uppercase rounded-sm border border-[#0B0B0C] transition-colors disabled:opacity-40 cursor-pointer"
          >
            + Pasang Iklan Pertama
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-sm border border-[#0B0B0C]/25 p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#0B0B0C]">Iklan Produk Terbaru</h3>
          <div className="divide-y divide-[#0B0B0C]/15">
            {products.slice(0, 3).map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {item.primary_image_url ? (
                    <img src={item.primary_image_url} alt={item.name} className="w-12 h-12 object-cover rounded-sm border border-[#0B0B0C]/20" />
                  ) : (
                    <div className="w-12 h-12 rounded-sm bg-[#F4F4F0] border border-[#0B0B0C]/20 flex items-center justify-center text-[#0B0B0C]/50">
                      <Image01 className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <p className="font-display text-xs font-bold text-[#0B0B0C]">{item.name}</p>
                    <p className="font-mono text-[11px] text-[#5E369C] font-bold">Rp {Number(item.price).toLocaleString('id-ID')}</p>
                  </div>
                </div>
                <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-xs bg-emerald-50 text-emerald-800 border border-emerald-300">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
