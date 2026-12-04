import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  MarkerPin01,
  MessageCircle01,
  Package,
  ShoppingBag01,
} from '@untitledui/icons';
import api from '../api/client';
import { formatProductAlt, updateClientSeo } from '../utils/seo';

interface ProductDetailPageProps {
  onNavigate: (path: string) => void;
}

interface DetailProduct {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  listing_type: 'product' | 'service';
  condition?: 'new' | 'used';
  stock?: number;
  pricing_type?: 'fixed' | 'starting_from' | 'negotiable';
  service_duration?: string;
  location?: string;
  primary_image_url?: string | null;
  images?: Array<{ id: number; url: string; is_primary?: boolean }>;
  category?: { id: number; name: string; slug: string };
  seller?: {
    id: number;
    name: string;
    profile?: {
      whatsapp_number?: string;
      city?: string;
      university?: { name: string; slug?: string };
    };
  };
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ onNavigate }) => {
  const slug = window.location.pathname.replace(/^\/produk\/?/, '').split('/')[0];
  const [product, setProduct] = useState<DetailProduct | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProduct = async () => {
      if (!slug) {
        setError('Produk tidak ditemukan.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await api.get<{ product: DetailProduct }>(`/products/by-slug/${encodeURIComponent(slug)}`);
        if (res?.product) {
          setProduct(res.product);
          api.post(`/products/${res.product.id}/track-view`).catch(() => {});

          const locationName =
            res.product.seller?.profile?.university?.name ||
            res.product.seller?.profile?.city ||
            res.product.location ||
            'Kampus Indonesia';
          const conditionLabel =
            res.product.listing_type === 'product' && res.product.condition
              ? res.product.condition === 'new'
                ? 'Baru'
                : 'Bekas'
              : '';
          const title = [
            `Jual ${res.product.name}`,
            conditionLabel,
            `di ${locationName} - Jualin`,
          ]
            .filter(Boolean)
            .join(' ');
          const formattedPrice = Number(res.product.price).toLocaleString('id-ID');

          updateClientSeo({
            title,
            description: `Beli ${res.product.name} harga Rp ${formattedPrice} di ${locationName}. Transaksi aman COD langsung ketemu & chat WhatsApp tanpa biaya admin di Jualin.`,
            canonicalPath: `/produk/${res.product.slug}`,
          });
        }
      } catch {
        setError('Produk tidak ditemukan atau sudah tidak aktif.');
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [slug]);

  const handleChatWhatsApp = (item: DetailProduct) => {
    api.post(`/products/${item.id}/track-wa-click`).catch(() => {});
    const rawWa = item.seller?.profile?.whatsapp_number;
    if (!rawWa) {
      alert('Nomor WhatsApp penjual belum tersedia.');
      return;
    }
    let cleanWa = rawWa.replace(/\D/g, '');
    if (cleanWa.startsWith('0')) cleanWa = `62${cleanWa.slice(1)}`;
    const text = `Halo ${item.seller?.name || ''}, saya tertarik dengan "${item.name}" yang Anda jual di Jualin (Rp ${Number(item.price).toLocaleString('id-ID')}). Apakah masih tersedia?`;
    window.open(`https://wa.me/${cleanWa}?text=${encodeURIComponent(text)}`, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F4F0] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0B0B0C] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#F4F4F0] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-sm border border-[#0B0B0C] shadow-[6px_6px_0px_0px_#0B0B0C] text-center space-y-4">
          <Package className="w-12 h-12 mx-auto text-[#5E369C]" />
          <h1 className="font-display text-xl font-bold text-[#0B0B0C]">Produk Tidak Ditemukan</h1>
          <p className="text-xs text-[#0B0B0C]/65">{error}</p>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="px-5 py-2.5 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-xs font-bold uppercase rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors cursor-pointer"
          >
            Kembali ke Katalog
          </button>
        </div>
      </div>
    );
  }

  const locationName =
    product.seller?.profile?.university?.name ||
    product.seller?.profile?.city ||
    product.location ||
    'Kampus Indonesia';
  const uniSlug = product.seller?.profile?.university?.slug;

  return (
    <div className="min-h-screen bg-[#F4F4F0] py-8 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-5">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#0B0B0C]/65">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 font-bold uppercase text-[#5E369C] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Beranda
          </button>
          <span>/</span>
          <span>{product.category?.name || 'Umum'}</span>
          <span>/</span>
          {uniSlug ? (
            <button
              type="button"
              onClick={() => onNavigate(`/kampus/${uniSlug}`)}
              className="hover:underline text-[#0B0B0C] cursor-pointer"
            >
              {locationName}
            </button>
          ) : (
            <span>{locationName}</span>
          )}
        </nav>

        <div className="bg-white p-5 sm:p-8 rounded-sm border border-[#0B0B0C] shadow-[8px_8px_0px_0px_#5E369C] grid md:grid-cols-2 gap-6 sm:gap-8">
          {(() => {
            const rawImages = product.images && product.images.length > 0
              ? [...product.images].sort((a, b) => Number(Boolean(b.is_primary)) - Number(Boolean(a.is_primary)))
              : product.primary_image_url
                ? [{ id: 0, url: product.primary_image_url, is_primary: true }]
                : [];
            const currentImg = rawImages[activeImageIndex]?.url || rawImages[0]?.url || null;

            return (
              <div className="space-y-3 flex flex-col items-center min-w-0">
                <div className={`${currentImg ? 'w-fit max-w-full' : 'w-full aspect-square'} rounded-sm bg-[#F4F4F0] border border-[#0B0B0C]/20 overflow-hidden relative`}>
                  {currentImg ? (
                    <img
                      src={currentImg}
                      alt={formatProductAlt(product.name, locationName)}
                      className="block w-auto max-w-full max-h-[380px] sm:max-h-[460px] object-contain"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#0B0B0C]/30">
                      <Package className="w-16 h-16 opacity-30" />
                    </div>
                  )}
                  {product.listing_type === 'product' && product.condition && (
                    <span className="absolute top-3 left-3 text-[10px] font-mono uppercase font-bold px-2.5 py-0.5 rounded-xs bg-white text-[#0B0B0C] border border-[#0B0B0C]/25">
                      Kondisi: {product.condition === 'new' ? 'Baru' : 'Bekas'}
                    </span>
                  )}
                  {rawImages.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => setActiveImageIndex((prev) => (prev - 1 + rawImages.length) % rawImages.length)}
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-[#0B0B0C]/25 text-[#0B0B0C] flex items-center justify-center hover:bg-[#0B0B0C] hover:text-white transition-colors cursor-pointer"
                        aria-label="Foto sebelumnya"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveImageIndex((prev) => (prev + 1) % rawImages.length)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-[#0B0B0C]/25 text-[#0B0B0C] flex items-center justify-center hover:bg-[#0B0B0C] hover:text-white transition-colors cursor-pointer"
                        aria-label="Foto berikutnya"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-xs bg-[#0B0B0C]/80 text-white font-mono text-[10px] font-bold">
                        {activeImageIndex + 1} / {rawImages.length}
                      </span>
                    </>
                  )}
                </div>

                {rawImages.length > 1 && (
                  <div className="flex flex-wrap items-center justify-center gap-2 w-full">
                    {rawImages.map((img, idx) => (
                      <button
                        key={img.id || idx}
                        type="button"
                        onClick={() => setActiveImageIndex(idx)}
                        className={`w-14 h-14 rounded-sm overflow-hidden border-2 bg-[#F4F4F0] transition-all cursor-pointer ${
                          idx === activeImageIndex
                            ? 'border-[#5E369C] ring-2 ring-[#5E369C]/25'
                            : 'border-[#0B0B0C]/20 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={`${product.name} - Foto ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          <div className="space-y-5 flex flex-col justify-between min-w-0">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-xs ${
                  product.listing_type === 'product' ? 'bg-[#0B0B0C] text-[#FAF7FC]' : 'bg-[#5E369C] text-[#FAF7FC]'
                }`}>
                  {product.listing_type === 'product' ? 'Barang Fisik' : 'Jasa / Freelance'}
                </span>
                <span className="text-xs font-mono text-[#0B0B0C]/60">• {product.category?.name || 'Umum'}</span>
              </div>

              <h1 className="font-display font-bold text-xl sm:text-3xl text-[#0B0B0C] leading-snug">
                {product.name}
              </h1>

              <div className="font-mono text-2xl sm:text-3xl font-bold text-[#5E369C]">
                Rp {Number(product.price).toLocaleString('id-ID')}
                {product.listing_type === 'service' && product.service_duration && (
                  <span className="text-xs font-normal text-[#0B0B0C]/60"> / {product.service_duration}</span>
                )}
              </div>

              <div className="p-3 rounded-sm bg-[#F4F4F0] border border-[#0B0B0C]/15 space-y-1.5 text-xs font-mono">
                <div className="flex items-center justify-between gap-2 text-[#0B0B0C]/70">
                  <span className="shrink-0">Lokasi:</span>
                  <span className="font-bold text-[#0B0B0C] flex items-center gap-1 min-w-0 truncate">
                    <MarkerPin01 className="w-3.5 h-3.5 text-[#5E369C] shrink-0" />
                    <span className="truncate">{locationName}</span>
                  </span>
                </div>
                {product.listing_type === 'product' && (
                  <div className="flex items-center justify-between text-[#0B0B0C]/70">
                    <span>Stok:</span>
                    <span className="font-bold text-[#0B0B0C]">
                      {(product.stock ?? 1) > 0 ? 'Tersedia' : 'Habis'}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <h2 className="font-mono text-xs font-bold text-[#0B0B0C] uppercase tracking-wider mb-1">Deskripsi</h2>
                <p className="text-xs sm:text-sm text-[#0B0B0C]/75 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#0B0B0C]/15">
              <div className="p-3 rounded-sm bg-[#F4F4F0] border border-[#0B0B0C]/15 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xs bg-[#0B0B0C] text-[#E1BEEF] flex items-center justify-center font-bold text-sm shrink-0">
                    {product.seller?.name ? product.seller.name.charAt(0).toUpperCase() : 'M'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-[#0B0B0C] truncate">{product.seller?.name}</p>
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    </div>
                    <p className="text-[11px] font-mono text-[#0B0B0C]/60 truncate">{locationName}</p>
                  </div>
                </div>
                {product.seller?.id && (
                  <button
                    type="button"
                    onClick={() => onNavigate(`/toko/${product.seller!.id}`)}
                    className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-[#5E369C] bg-white hover:bg-[#5E369C] hover:text-white px-2.5 py-1.5 rounded-xs border border-[#5E369C]/35 transition-colors shrink-0 cursor-pointer"
                  >
                    <ShoppingBag01 className="w-3 h-3" /> Lihat Toko &rarr;
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleChatWhatsApp(product)}
                className="w-full py-3 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white font-mono text-xs font-bold uppercase rounded-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageCircle01 className="w-4 h-4" /> Hubungi via WhatsApp
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
