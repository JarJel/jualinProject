import React, { useState, useEffect } from 'react';
import { Building01, CheckCircle, MarkerPin01, MessageCircle01, Package } from '@untitledui/icons';
import api from '../api/client';
import { formatProductAlt } from '../utils/seo';

interface SellerStorefrontPageProps {
  onNavigate: (path: string) => void;
}

export const SellerStorefrontPage: React.FC<SellerStorefrontPageProps> = ({ onNavigate }) => {
  const params = new URLSearchParams(window.location.search);
  const pathParts = window.location.pathname.split('/').filter(Boolean);
  const sellerId = params.get('id') || (pathParts[0] === 'toko' && pathParts[1] ? pathParts[1] : '');

  const [loading, setLoading] = useState(true);
  const [seller, setSeller] = useState<{
    id: number;
    name: string;
    is_verified: boolean;
    city?: string | null;
    bio?: string | null;
    whatsapp_number?: string | null;
    university?: string | null;
  } | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!sellerId) {
      setErrorMsg('Toko tidak ditemukan.');
      setLoading(false);
      return;
    }

    api
      .get<{ seller: any; products: any[] }>(`/sellers/${sellerId}/storefront`)
      .then((res) => {
        setSeller(res.seller);
        setProducts(res.products || []);
      })
      .catch(() => setErrorMsg('Toko seller tidak ditemukan.'))
      .finally(() => setLoading(false));
  }, [sellerId]);

  const handleChatWa = (item: any) => {
    const wa = seller?.whatsapp_number;
    if (!wa) {
      alert('Penjual belum melengkapi nomor WhatsApp aktif.');
      return;
    }
    api.post(`/products/${item.id}/track-wa-click`).catch(() => {});
    let cleanWa = wa.replace(/[^0-9]/g, '');
    if (cleanWa.startsWith('0')) cleanWa = '62' + cleanWa.slice(1);
    const message = `Halo ${seller?.name}, saya tertarik dengan "${item.name}" seharga Rp ${Number(item.price).toLocaleString('id-ID')} di toko Jualin Anda.`;
    window.open(`https://wa.me/${cleanWa}?text=${encodeURIComponent(message)}`, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-[#F4F4F0] flex flex-col items-center justify-center p-8">
        <div className="w-8 h-8 border-2 border-[#0B0B0C] border-t-transparent rounded-full animate-spin mb-3" />
        <p className="font-mono text-xs text-[#0B0B0C]/60">Memuat etalase toko...</p>
      </div>
    );
  }

  if (errorMsg || !seller) {
    return (
      <div className="min-h-[60vh] bg-[#F4F4F0] flex flex-col items-center justify-center p-8 text-center">
        <p className="font-display text-xl font-bold text-[#0B0B0C] mb-2">{errorMsg || 'Toko tidak ditemukan'}</p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="px-5 py-2.5 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-xs font-bold uppercase rounded-sm cursor-pointer"
        >
          &larr; Kembali ke Katalog
        </button>
      </div>
    );
  }

  return (
    <div
      className="min-h-[calc(100vh-76px)] bg-[#F4F4F0] text-[#0B0B0C] py-10 px-5 sm:px-8"
      style={{
        backgroundSize: '40px 40px',
        backgroundImage:
          'linear-gradient(to right, rgba(11, 11, 12, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 11, 12, 0.05) 1px, transparent 1px)',
      }}
    >
      <div className="max-w-6xl mx-auto space-y-8">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="font-mono text-xs font-bold uppercase text-[#5E369C] hover:text-[#0B0B0C] inline-flex items-center gap-1.5 cursor-pointer"
        >
          &larr; Kembali ke Katalog Publik
        </button>

        {/* 1 Container Utama Etalase Toko */}
        <div className="bg-white p-5 sm:p-8 rounded-sm border border-[#0B0B0C] shadow-[6px_6px_0px_0px_#5E369C] space-y-6">
          {/* Header Profil Toko */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-[#0B0B0C]/15">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-sm bg-[#0B0B0C] text-[#E1BEEF] font-display text-xl sm:text-2xl font-bold flex items-center justify-center shrink-0">
                {seller.name.charAt(0).toUpperCase()}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B0B0C]">{seller.name}</h1>
                  {seller.is_verified && (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase font-bold px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-xs">
                      <CheckCircle className="w-3 h-3" /> Terverifikasi
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#0B0B0C]/65">
                  {seller.university && (
                    <span className="inline-flex items-center gap-1">
                      <Building01 className="w-3.5 h-3.5" /> {seller.university}
                    </span>
                  )}
                  {seller.city && (
                    <span className="inline-flex items-center gap-1">
                      <MarkerPin01 className="w-3.5 h-3.5" /> {seller.city}
                    </span>
                  )}
                </div>
                {seller.bio && <p className="text-xs text-[#0B0B0C]/75 pt-1 max-w-2xl">{seller.bio}</p>}
              </div>
            </div>

            <div className="shrink-0 text-left sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-[#0B0B0C]/15">
              <p className="font-mono text-[10px] uppercase text-[#0B0B0C]/55 font-bold">Etalase Aktif</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#5E369C]">{products.length}</p>
              <p className="font-mono text-[11px] text-[#0B0B0C]/60">Produk &amp; Jasa</p>
            </div>
          </div>

          {/* Grid Produk Toko (5 Kolom di Desktop) */}
          {products.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-display font-bold text-base text-[#0B0B0C]">Belum ada produk aktif di toko ini.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {products.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#F4F4F0]/40 rounded-sm border border-[#0B0B0C]/20 overflow-hidden flex flex-col justify-between hover:border-[#0B0B0C] transition-colors"
                >
                  <div>
                    <div className="w-full h-32 sm:h-36 bg-[#F4F4F0] relative border-b border-[#0B0B0C]/10">
                      {item.primary_image_url ? (
                        <img
                          src={item.primary_image_url}
                          alt={formatProductAlt(item.name, seller.university || seller.city)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#0B0B0C]/30">
                          <Package className="w-7 h-7" />
                        </div>
                      )}
                      {item.is_boosted && (
                        <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-[#5E369C] text-white font-mono text-[9px] font-bold uppercase rounded-xs">
                          Featured
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 sm:p-3 space-y-1">
                      <span className="font-mono text-[9px] font-bold text-[#0B0B0C]/60 uppercase block truncate">
                        {item.category?.name || 'Umum'}
                      </span>
                      <h2 className="font-display font-bold text-xs sm:text-sm text-[#0B0B0C] truncate">{item.name}</h2>
                      <p className="font-mono font-bold text-xs sm:text-sm text-[#5E369C] pt-0.5">
                        Rp {Number(item.price).toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>
                  <div className="p-2 sm:p-2.5 border-t border-[#0B0B0C]/10 bg-white">
                    <button
                      type="button"
                      onClick={() => handleChatWa(item)}
                      className="w-full py-1.5 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white font-mono text-[10px] font-bold uppercase rounded-sm inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <MessageCircle01 className="w-3 h-3" /> Chat WA
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
