import React, { useState, useEffect } from 'react';
import { Plus, Image01, Trash01, ChevronLeft, ChevronRight, CheckCircle, Zap, Edit02, SearchLg } from '@untitledui/icons';
import { Product } from '../../types';

interface ProductsTabProps {
  isSellerActive: boolean;
  loadingProducts: boolean;
  products: Product[];
  quotaInfo?: {
    active_count: number;
    listing_quota: number;
    remaining_quota: number;
    is_full: boolean;
  } | null;
  boostBalance?: number;
  onOpenAddModal: () => void;
  onEditProduct?: (id: number) => void;
  onToggleStatus?: (id: number, nextStatus: 'active' | 'draft') => void;
  onDeleteProduct: (id: number) => void;
  onMarkAsSold: (id: number) => void;
  onBoostProduct?: (id: number) => void;
}

const ITEMS_PER_PAGE = 9;

export const ProductsTab: React.FC<ProductsTabProps> = ({
  isSellerActive,
  loadingProducts,
  products,
  quotaInfo,
  boostBalance = 0,
  onOpenAddModal,
  onEditProduct,
  onToggleStatus,
  onDeleteProduct,
  onMarkAsSold,
  onBoostProduct,
}) => {
  const [page, setPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft' | 'sold' | 'boosted'>('all');

  const filteredProducts = products.filter((item) => {
    const matchesSearch =
      !searchQuery.trim() ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'boosted'
        ? Boolean(item.is_boosted)
        : item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [filteredProducts.length, page, totalPages]);

  const paginatedProducts = filteredProducts.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#0B0B0C]/15">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#5E369C] font-bold block mb-1">
            Seller Hub / Katalog
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0C]">
            Katalog Produk &amp; Jasa
          </h1>
          <p className="text-xs text-[#0B0B0C]/65 mt-1">
            Kelola listing barang bekas, peralatan kuliah, atau jasa yang Anda tawarkan
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          {quotaInfo && (
            <span className={`font-mono text-xs px-3 py-2 rounded-sm border ${
              quotaInfo.is_full
                ? 'bg-rose-50 text-rose-800 border-rose-300 font-bold'
                : 'bg-white text-[#0B0B0C]/70 border-[#0B0B0C]/20'
            }`}>
              Kuota: <strong className="text-[#0B0B0C]">{quotaInfo.active_count}/{quotaInfo.listing_quota}</strong>
            </span>
          )}
          <span className="font-mono text-xs text-[#0B0B0C]/70 bg-white px-3 py-2 rounded-sm border border-[#0B0B0C]/20">
            Total: <strong className="text-[#0B0B0C]">{products.length}</strong> produk
          </span>
          <button
            type="button"
            disabled={!isSellerActive}
            onClick={onOpenAddModal}
            className="px-4 py-2.5 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white font-mono text-xs font-bold uppercase rounded-sm border border-[#0B0B0C] transition-colors inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Pasang Iklan Baru
          </button>
        </div>
      </div>

      {/* Filter & Search Bar Etalase Seller */}
      {products.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-3.5 rounded-sm border border-[#0B0B0C]/20">
          <div className="relative flex-1">
            <SearchLg className="w-4 h-4 text-[#0B0B0C]/45 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari produk di etalase Anda..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 pl-9 pr-3 bg-[#F4F4F0] border border-[#0B0B0C]/20 rounded-sm text-xs focus:outline-none focus:border-[#0B0B0C]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'active', label: 'Aktif' },
              { id: 'draft', label: 'Draft' },
              { id: 'sold', label: 'Terjual' },
              { id: 'boosted', label: 'Boosted' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.id as any);
                  setPage(1);
                }}
                className={`px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase rounded-sm border transition-colors cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C]'
                    : 'bg-[#F4F4F0] text-[#0B0B0C]/70 border-[#0B0B0C]/15 hover:border-[#0B0B0C]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* List Produk */}
      {loadingProducts ? (
        <div className="py-12 text-center">
          <div className="w-8 h-8 border-2 border-[#0B0B0C] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="font-mono text-xs text-[#0B0B0C]/60">Memuat katalog Anda...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="p-12 bg-white rounded-sm border border-[#0B0B0C]/25 text-center">
          <p className="font-display text-sm font-bold text-[#0B0B0C]">Belum ada barang di etalase Anda.</p>
          <p className="text-xs text-[#0B0B0C]/60 mt-1 mb-4">Mulai tawarkan barang kuliah atau jasa freelance Anda.</p>
          <button
            type="button"
            disabled={!isSellerActive}
            onClick={onOpenAddModal}
            className="px-4 py-2 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white font-mono text-xs font-bold uppercase rounded-sm border border-[#0B0B0C] transition-colors disabled:opacity-40 cursor-pointer"
          >
            + Pasang Iklan Sekarang
          </button>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedProducts.map((item) => (
            <div key={item.id} className="bg-white rounded-sm border border-[#0B0B0C]/25 overflow-hidden flex flex-col justify-between hover:border-[#0B0B0C] transition-colors">
              <div>
                {/* Foto Thumbnail */}
                <div className="w-full h-44 bg-[#F4F4F0] relative border-b border-[#0B0B0C]/15">
                  {item.primary_image_url ? (
                    <img src={item.primary_image_url} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#0B0B0C]/30">
                      <Image01 className="w-8 h-8" />
                    </div>
                  )}
                  <span className="absolute top-2.5 left-2.5 font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-xs bg-white text-[#0B0B0C] border border-[#0B0B0C]/25">
                    {item.listing_type === 'product' ? (item.condition === 'new' ? 'Baru' : 'Bekas') : 'Jasa'}
                  </span>
                </div>

                {/* Info Produk */}
                <div className="p-4 space-y-1.5">
                  <span className="font-mono text-[10px] font-bold text-[#0B0B0C]/60 uppercase tracking-wider block">
                    {item.category?.name || 'Umum'}
                  </span>
                  <h3 className="font-display text-sm font-bold text-[#0B0B0C] line-clamp-1">{item.name}</h3>
                  <p className="text-xs text-[#0B0B0C]/65 line-clamp-2">{item.description}</p>
                  <p className="font-mono text-sm font-bold text-[#5E369C] pt-1">
                    Rp {Number(item.price).toLocaleString('id-ID')}
                    {item.listing_type === 'service' && item.service_duration && (
                      <span className="text-[10px] text-[#0B0B0C]/60 font-normal"> / {item.service_duration}</span>
                    )}
                  </p>
                </div>
              </div>

              {/* Aksi */}
              <div className="px-4 py-3 border-t border-[#0B0B0C]/10 bg-[#F4F4F0]/60 flex items-center justify-between gap-2">
                <span className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-xs border ${
                  item.status === 'active'
                    ? 'text-emerald-800 bg-emerald-50 border-emerald-300'
                    : item.status === 'sold'
                    ? 'text-[#0B0B0C]/70 bg-[#0B0B0C]/10 border-[#0B0B0C]/20'
                    : 'text-rose-800 bg-rose-50 border-rose-300'
                }`}>
                  {item.status === 'sold' ? 'TERJUAL' : item.status}
                </span>

                <div className="flex items-center gap-1.5">
                  {item.status === 'active' && onBoostProduct && (
                    <button
                      type="button"
                      disabled={boostBalance <= 0}
                      onClick={() => onBoostProduct(item.id)}
                      className="px-2.5 py-1 font-mono text-[10px] font-bold uppercase bg-[#5E369C] text-[#FAF7FC] hover:bg-[#0B0B0C] hover:text-[#E1BEEF] rounded-sm border border-[#5E369C] transition-colors inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      title={boostBalance > 0 ? 'Promosikan Produk (1 Boost)' : 'Saldo boost habis'}
                    >
                      <Zap className="w-3 h-3" /> Boost
                    </button>
                  )}
                  {item.status === 'active' && (
                    <button
                      type="button"
                      onClick={() => onMarkAsSold(item.id)}
                      className="px-2.5 py-1 font-mono text-[10px] font-bold uppercase bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white rounded-sm border border-[#0B0B0C] transition-colors inline-flex items-center gap-1 cursor-pointer"
                      title="Tandai Sudah Terjual"
                    >
                      <CheckCircle className="w-3 h-3" /> Terjual
                    </button>
                  )}
                  {onToggleStatus && (item.status === 'active' || item.status === 'draft') && (
                    <button
                      type="button"
                      onClick={() => onToggleStatus(item.id, item.status === 'active' ? 'draft' : 'active')}
                      className="px-2 py-1 font-mono text-[10px] font-bold uppercase bg-white text-[#0B0B0C] hover:bg-[#F4F4F0] rounded-sm border border-[#0B0B0C]/25 transition-colors cursor-pointer"
                      title={item.status === 'active' ? 'Arsipkan ke Draft' : 'Aktifkan Kembali'}
                    >
                      {item.status === 'active' ? 'Draft' : 'Aktifkan'}
                    </button>
                  )}
                  {onEditProduct && (
                    <button
                      type="button"
                      onClick={() => onEditProduct(item.id)}
                      className="p-1.5 text-[#0B0B0C]/70 hover:text-[#5E369C] hover:bg-[#FAF7FC] rounded-sm transition-colors cursor-pointer"
                      title="Edit Produk"
                    >
                      <Edit02 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteProduct(item.id)}
                    className="p-1.5 text-[#0B0B0C]/60 hover:text-rose-600 hover:bg-rose-50 rounded-sm transition-colors cursor-pointer"
                    title="Hapus Produk"
                  >
                    <Trash01 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          </div>

          {/* Pagination Katalog Produk */}
          {totalPages > 1 && (
            <div className="p-4 bg-white rounded-sm border border-[#0B0B0C]/25 flex items-center justify-between font-mono text-xs">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3 py-1.5 bg-white border border-[#0B0B0C]/25 rounded-sm font-bold text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#E1BEEF] disabled:opacity-40 transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <span className="text-[#0B0B0C]/70">
                Halaman <strong className="text-[#0B0B0C]">{page}</strong> dari <strong className="text-[#0B0B0C]">{totalPages}</strong>
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3 py-1.5 bg-white border border-[#0B0B0C]/25 rounded-sm font-bold text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#E1BEEF] disabled:opacity-40 transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
