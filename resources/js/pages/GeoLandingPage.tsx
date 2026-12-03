import React, { useEffect, useState } from 'react';
import { Building01, MarkerPin01, MessageCircle01, Package } from '@untitledui/icons';
import api from '../api/client';
import { formatProductAlt, updateClientSeo } from '../utils/seo';

interface GeoLandingPageProps {
  onNavigate: (path: string) => void;
}

interface GeoProduct {
  id: number;
  name: string;
  slug: string;
  price: string;
  listing_type: 'product' | 'service';
  is_boosted?: boolean;
  primary_image_url?: string | null;
  category?: { name: string };
  seller?: {
    name: string;
    profile?: {
      whatsapp_number?: string;
      city?: string;
      university?: { name: string };
    };
  };
}

export const GeoLandingPage: React.FC<GeoLandingPageProps> = ({ onNavigate }) => {
  const pathname = window.location.pathname;
  const isCampus = pathname.startsWith('/kampus/');
  const slug = pathname.replace(/^\/(kampus|area)\//, '').split('/')[0];

  const [locationName, setLocationName] = useState<string>('');
  const [cityName, setCityName] = useState<string>('');
  const [products, setProducts] = useState<GeoProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const loadGeoData = async () => {
      try {
        setLoading(true);
        setNotFound(false);
        const endpoint = isCampus
          ? `/geo/kampus/${encodeURIComponent(slug)}`
          : `/geo/area/${encodeURIComponent(slug)}`;

        const res = await api.get<{
          location: { name: string; city?: string; slug: string };
          products: GeoProduct[];
        }>(endpoint);

        if (res?.location) {
          setLocationName(res.location.name);
          setCityName(res.location.city || '');
          setProducts(res.products || []);

          updateClientSeo({
            title: `Jual Beli Barang & Kebutuhan Mahasiswa di ${res.location.name} - Jualin`,
            description: `Temukan barang kuliah, buku referensi, perlengkapan kos, dan jasa freelance mahasiswa di ${res.location.name}. 0% komisi, COD aman langsung ketemu via WhatsApp di Jualin.`,
            canonicalPath: isCampus ? `/kampus/${res.location.slug}` : `/area/${res.location.slug}`,
          });
        }
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      loadGeoData();
    }
  }, [slug, isCampus]);

  const handleChatWa = (item: GeoProduct, e: React.MouseEvent) => {
    e.stopPropagation();
    api.post(`/products/${item.id}/track-wa-click`).catch(() => {});
    const rawWa = item.seller?.profile?.whatsapp_number;
    if (!rawWa) {
      alert('Nomor WhatsApp penjual belum tersedia.');
      return;
    }
    let cleanWa = rawWa.replace(/\D/g, '');
    if (cleanWa.startsWith('0')) cleanWa = `62${cleanWa.slice(1)}`;
    const text = `Halo ${item.seller?.name || ''}, saya tertarik dengan "${item.name}" di Jualin (Rp ${Number(item.price).toLocaleString('id-ID')}). Apakah masih tersedia?`;
    window.open(`https://wa.me/${cleanWa}?text=${encodeURIComponent(text)}`, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F4F0] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0B0B0C] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-[#F4F4F0] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-sm border border-[#0B0B0C] shadow-[6px_6px_0px_0px_#0B0B0C] text-center space-y-4">
          <Building01 className="w-12 h-12 mx-auto text-[#5E369C]" />
          <h1 className="font-display text-xl font-bold text-[#0B0B0C]">Lokasi / Kampus Tidak Ditemukan</h1>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="px-5 py-2.5 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-xs font-bold uppercase rounded-sm cursor-pointer"
          >
            Kembali ke Katalog Utama
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F0] py-8 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="font-mono text-xs font-bold uppercase text-[#5E369C] hover:underline cursor-pointer"
        >
          &larr; Kembali ke Katalog Publik
        </button>

        <div className="bg-white p-5 sm:p-8 rounded-sm border border-[#0B0B0C] shadow-[6px_6px_0px_0px_#5E369C] space-y-6">
          <div className="pb-6 border-b border-[#0B0B0C]/15 space-y-2.5">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold px-2.5 py-1 bg-[#0B0B0C] text-[#E1BEEF] rounded-xs">
              {isCampus ? <Building01 className="w-3.5 h-3.5" /> : <MarkerPin01 className="w-3.5 h-3.5" />}
              <span>{isCampus ? 'Etalase Kampus' : 'Area & Kota'}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B0B0C] tracking-tight">
              Jual Beli Barang &amp; Kebutuhan Mahasiswa di {locationName}
            </h1>

            <p className="text-xs sm:text-sm text-[#0B0B0C]/75 max-w-3xl leading-relaxed">
              Temukan beragam kebutuhan kuliah, buku referensi bekas, alat lab, perlengkapan kos, hingga jasa freelance dari mahasiswa terverifikasi di{' '}
              <strong>{locationName}</strong>
              {cityName ? ` (${cityName})` : ''}. Semua transaksi bebas komisi (0%) dan dapat dilakukan secara COD langsung atau chat WhatsApp lewat Jualin (Jualinn).
            </p>
          </div>

          {products.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="font-display font-bold text-base text-[#0B0B0C]">
                Belum ada listing aktif di {locationName}.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/activation')}
                className="px-4 py-2 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-xs font-bold uppercase rounded-sm cursor-pointer"
              >
                Jadilah Penjual Pertama di {locationName} &rarr;
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {products.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onNavigate(`/produk/${item.slug}`)}
                  className="bg-[#F4F4F0]/40 rounded-sm border border-[#0B0B0C]/20 overflow-hidden flex flex-col justify-between hover:border-[#0B0B0C] transition-colors cursor-pointer"
                >
                  <div>
                    <div className="w-full h-32 sm:h-36 bg-[#F4F4F0] relative border-b border-[#0B0B0C]/10">
                      {item.primary_image_url ? (
                        <img
                          src={item.primary_image_url}
                          alt={formatProductAlt(item.name, locationName)}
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
                      <a
                        href={`/produk/${item.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onNavigate(`/produk/${item.slug}`);
                        }}
                        className="font-display font-bold text-xs sm:text-sm text-[#0B0B0C] truncate block hover:text-[#5E369C]"
                      >
                        {item.name}
                      </a>
                      <p className="font-mono font-bold text-xs sm:text-sm text-[#5E369C]">
                        Rp {Number(item.price).toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>
                  <div className="p-2 sm:p-2.5 border-t border-[#0B0B0C]/10 bg-white">
                    <button
                      type="button"
                      onClick={(e) => handleChatWa(item, e)}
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

export default GeoLandingPage;
