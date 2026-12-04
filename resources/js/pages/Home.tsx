import React, { useState, useEffect, useRef } from 'react';
import { Button, Input, Badge, Card, CardBody, CardFooter, CustomDropdown } from '../components/ui';
import {
  SearchLg,
  FilterLines,
  Building01,
  Tag01,
  Package,
  ChevronRight,
  ChevronLeft,
  XClose,
  RefreshCw01,
  MessageCircle01,
  Check,
  CheckCircle,
  MarkerPin01,
  Sliders01,
  Flag01,
  AlertTriangle,
  Image01
} from '@untitledui/icons';
import api from '../api/client';
import { formatProductAlt, updateClientSeo } from '../utils/seo';

interface HomeProps {
  onNavigate: (path: string) => void;
}

interface UniversityItem {
  id: number;
  name: string;
  slug: string;
  city?: string;
}

interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  listing_type: 'product' | 'service' | 'both';
}

interface CatalogProductItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string | number;
  listing_type: 'product' | 'service';
  condition?: 'new' | 'used';
  pricing_type?: 'fixed' | 'starting_from' | 'negotiable';
  service_duration?: string;
  location?: string;
  primary_image_url?: string;
  images?: Array<{ id: number; url: string; is_primary?: boolean }>;
  category?: CategoryItem;
  seller?: {
    id: number;
    name: string;
    profile?: {
      city?: string;
      whatsapp_number?: string;
      university?: UniversityItem;
    };
    seller_account?: {
      id: number;
      status: string;
    };
  };
}

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  // Query States
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [listingType, setListingType] = useState<'all' | 'product' | 'service'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedCondition, setSelectedCondition] = useState<string>('');
  const [selectedUniversities, setSelectedUniversities] = useState<number[]>([]);
  const [sortBy, setSortBy] = useState<string>('latest');
  const [page, setPage] = useState<number>(1);

  // Data States
  const [products, setProducts] = useState<CatalogProductItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [universities, setUniversities] = useState<UniversityItem[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [showFilterDrawer, setShowFilterDrawer] = useState<boolean>(false);

  // Detail Modal & Report Modal State
  const [selectedProduct, setSelectedProduct] = useState<CatalogProductItem | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [showReportModal, setShowReportModal] = useState<boolean>(false);
  const [reportCategory, setReportCategory] = useState<string>('fraud_scam');
  const [reportDescription, setReportDescription] = useState<string>('');
  const [submittingReport, setSubmittingReport] = useState<boolean>(false);
  const [reportStatusMsg, setReportStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Sentinel ref untuk Infinite Scroll
  const bottomSentinelRef = useRef<HTMLDivElement>(null);

  // Search Debounce (350ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1); // Reset ke page 1 tiap ubah query
    }, 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Load Kategori & Universitas untuk Filter
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [resCats, resUnis] = await Promise.all([
          api.get<{ categories: CategoryItem[] }>('/categories').catch(() => ({ categories: [] })),
          api.get<{ universities: UniversityItem[] }>('/universities').catch(() => ({ universities: [] })),
        ]);
        if (resCats?.categories) setCategories(resCats.categories);
        if (resUnis?.universities) setUniversities(resUnis.universities);
      } catch {
        // Abaikan
      }
    };
    fetchMetadata();
  }, []);

  // Fetch Produk Berdasarkan Query Filter & Halaman
  const fetchProducts = async (currentPage: number, isInitial: boolean = false) => {
    try {
      if (isInitial) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const params: any = {
        page: currentPage,
        per_page: 9,
        sort: sortBy,
      };

      if (debouncedSearch) params.q = debouncedSearch;
      if (listingType !== 'all') params.listing_type = listingType;
      if (selectedCategory) params.category_id = selectedCategory;
      if (selectedCondition) params.condition = selectedCondition;
      if (selectedUniversities.length > 0) params.university_ids = selectedUniversities.join(',');

      const res = await api.get<any>('/products', { params });
      if (res) {
        // Mendukung format pagination Laravel ($res.data) atau array langsung ($res)
        const items = Array.isArray(res) ? res : (Array.isArray(res.data) ? res.data : []);
        
        if (currentPage === 1) {
          setProducts(items);
        } else {
          // Append data baru tanpa duplikat id
          setProducts((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            const newUnique = items.filter((p: CatalogProductItem) => !existingIds.has(p.id));
            return [...prev, ...newUnique];
          });
        }

        setTotalItems(res.total ?? items.length);
        setTotalPages(res.last_page ?? 1);
      }
    } catch (err) {
      console.error('Fetch products error:', err);
      if (currentPage === 1) setProducts([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Reset ke halaman 1 saat filter query berubah
  useEffect(() => {
    setPage(1);
    fetchProducts(1, true);
  }, [debouncedSearch, listingType, selectedCategory, selectedCondition, selectedUniversities, sortBy]);

  // Load more saat page bertambah (> 1)
  useEffect(() => {
    if (page > 1) {
      fetchProducts(page, false);
    }
  }, [page]);

  // IntersectionObserver untuk mentok bawah otomatis load next page
  useEffect(() => {
    const sentinel = bottomSentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !loading && !loadingMore && page < totalPages) {
          setPage((prevPage) => prevPage + 1);
        }
      },
      {
        root: null,
        rootMargin: '200px', // Trigger sebelum user benar-benar menyentuh pixel terbawah
        threshold: 0.1,
      }
    );

    observer.observe(sentinel);
    return () => {
      observer.disconnect();
    };
  }, [loading, loadingMore, page, totalPages]);

  // Toggle Pilihan Universitas
  const toggleUniversity = (id: number) => {
    setPage(1);
    setSelectedUniversities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Reset Semua Filter
  const handleResetFilters = () => {
    setSearchTerm('');
    setDebouncedSearch('');
    setListingType('all');
    setSelectedCategory('');
    setSelectedCondition('');
    setSelectedUniversities([]);
    setSortBy('latest');
    setPage(1);
  };

  // Buka WhatsApp Chat
  const handleChatWhatsApp = (item: CatalogProductItem) => {
    const wa = item.seller?.profile?.whatsapp_number;
    if (!wa) {
      alert('Penjual belum melengkapi nomor WhatsApp aktif di profilnya.');
      return;
    }

    api.post(`/products/${item.id}/track-wa-click`).catch(() => {});

    // Format nomor WhatsApp (08xx -> 628xx)
    let cleanWa = wa.replace(/[^0-9]/g, '');
    if (cleanWa.startsWith('0')) {
      cleanWa = '62' + cleanWa.slice(1);
    }

    const message = `Halo ${item.seller?.name || 'Penjual'}, saya tertarik dengan iklan "${item.name}" seharga Rp ${Number(item.price).toLocaleString('id-ID')} di Jualin. Apakah masih tersedia?`;
    window.open(`https://wa.me/${cleanWa}?text=${encodeURIComponent(message)}`, '_blank');
  };

  // Sinkronkan SEO title & canonical saat berada di beranda / detail modal
  useEffect(() => {
    if (!selectedProduct) {
      updateClientSeo({
        title: 'Jualin (Jualinn) - Marketplace Mahasiswa & Jual Beli COD Kampus',
        description:
          'Jualin (Jualinn) adalah marketplace mahasiswa Indonesia untuk jual beli kebutuhan kuliah, buku, alat lab, barang kos, dan jasa freelance. 0% komisi, COD aman di kampus & langsung chat WhatsApp.',
        canonicalPath: '/',
      });
    }
  }, [selectedProduct]);

  // Buka Modal Detail Produk
  const handleOpenDetail = (item: CatalogProductItem) => {
    setSelectedProduct(item);
    setActiveImageIndex(0);
    setShowReportModal(false);
    setReportStatusMsg(null);
    api.post(`/products/${item.id}/track-view`).catch(() => {});
  };

  // Kirim Laporan Iklan
  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    if (!api.getToken()) {
      setReportStatusMsg({
        type: 'error',
        text: 'Silakan login terlebih dahulu untuk mengajukan laporan pelanggaran iklan.',
      });
      return;
    }

    setSubmittingReport(true);
    setReportStatusMsg(null);

    try {
      const res = await api.post<any>(`/products/${selectedProduct.id}/report`, {
        report_category: reportCategory,
        description: reportDescription,
      });

      setReportStatusMsg({
        type: 'success',
        text: res.message || 'Laporan berhasil diajukan dan sedang diproses tim Superadmin.',
      });

      setTimeout(() => {
        setShowReportModal(false);
        setReportDescription('');
        setReportStatusMsg(null);
      }, 2500);
    } catch (err: any) {
      setReportStatusMsg({
        type: 'error',
        text: err?.data?.message || err?.message || 'Gagal mengirim laporan. Pastikan Anda telah login.',
      });
    } finally {
      setSubmittingReport(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#0B0B0C] selection:bg-[#5E369C] selection:text-[#FAF7FC]">
      {/* 1. HERO BANNER EDITORIAL */}
      <section
        className="border-b border-[#0B0B0C]/15 relative"
        style={{
          backgroundSize: '40px 40px',
          backgroundImage:
            'linear-gradient(to right, rgba(11, 11, 12, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 11, 12, 0.05) 1px, transparent 1px)',
        }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#0B0B0C] text-[#F4F4F0] font-mono text-[11px] rounded-sm">
                <span>KATALOG MAHASISWA TERVERIFIKASI SE-INDONESIA</span>
              </div>
              <h1 className="font-display font-bold text-3xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.08] text-[#0B0B0C]">
                Jual Beli Kebutuhan Kuliah,{' '}
                <span className="bg-[#5E369C] text-[#FAF7FC] px-2 inline-block">
                  Aman & Terjangkau.
                </span>
              </h1>
              <p className="text-[#0B0B0C]/70 text-sm sm:text-base leading-relaxed max-w-xl">
                Temukan buku referensi, alat lab, perlengkapan kos, hingga portofolio jasa freelance mahasiswa lintas kampus se-Indonesia.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/activation')}
                  className="px-5 py-2.5 bg-[#0B0B0C] text-[#E1BEEF] font-semibold text-xs sm:text-sm rounded-sm hover:bg-[#5E369C] hover:text-white border border-[#0B0B0C] transition-colors flex items-center gap-2 cursor-pointer"
                >
                  Mulai Jualan Gratis
                  <span>&rarr;</span>
                </button>
              </div>
            </div>

            <div className="hidden md:flex shrink-0 items-center justify-center">
              <img
                src="/images/ilustration.webp"
                alt="Ilustrasi Jualin"
                className="w-48 sm:w-60 md:w-72 h-auto object-contain transition-transform duration-300 hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. SEARCH & QUICK FILTER BAR EDITORIAL */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-8">
        <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#0B0B0C]/20 shadow-[4px_4px_0px_0px_#0B0B0C] space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Input Search */}
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#0B0B0C]/50">
                <SearchLg className="w-5 h-5" />
              </div>
              <input
                type="text"
                placeholder="Cari buku, praktikum, gadget, atau jasa mahasiswa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-sm border border-[#0B0B0C]/25 text-xs sm:text-sm font-semibold text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] transition-colors"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#0B0B0C]/50 hover:text-[#0B0B0C] cursor-pointer"
                >
                  <XClose className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Segment Type: Semua / Barang / Jasa */}
            <div className="flex items-center gap-1.5 p-1 bg-[#F4F4F0] rounded-sm border border-[#0B0B0C]/20 self-start md:self-auto">
              <button
                type="button"
                onClick={() => { setListingType('all'); setPage(1); }}
                className={`px-3.5 py-1.5 rounded-xs text-xs font-mono uppercase transition-colors cursor-pointer ${
                  listingType === 'all'
                    ? 'bg-[#0B0B0C] text-[#E1BEEF] font-bold'
                    : 'text-[#0B0B0C]/70 hover:text-[#0B0B0C]'
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => { setListingType('product'); setPage(1); }}
                className={`px-3.5 py-1.5 rounded-xs text-xs font-mono uppercase transition-colors flex items-center gap-1.5 cursor-pointer ${
                  listingType === 'product'
                    ? 'bg-[#0B0B0C] text-[#E1BEEF] font-bold'
                    : 'text-[#0B0B0C]/70 hover:text-[#0B0B0C]'
                }`}
              >
                <Package className="w-3.5 h-3.5" /> Barang
              </button>
              <button
                type="button"
                onClick={() => { setListingType('service'); setPage(1); }}
                className={`px-3.5 py-1.5 rounded-xs text-xs font-mono uppercase transition-colors flex items-center gap-1.5 cursor-pointer ${
                  listingType === 'service'
                    ? 'bg-[#0B0B0C] text-[#E1BEEF] font-bold'
                    : 'text-[#0B0B0C]/70 hover:text-[#0B0B0C]'
                }`}
              >
                <Tag01 className="w-3.5 h-3.5" /> Jasa
              </button>
            </div>

            {/* Mobile Filter Toggle & Sort Dropdown */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFilterDrawer(!showFilterDrawer)}
                className={`lg:hidden px-3 py-2 rounded-sm text-xs font-mono uppercase border transition-colors flex items-center gap-1.5 cursor-pointer ${
                  selectedUniversities.length > 0 || selectedCategory || selectedCondition
                    ? 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C]'
                    : 'bg-white text-[#0B0B0C] border-[#0B0B0C]/25'
                }`}
              >
                <FilterLines className="w-4 h-4" />
                <span>Filter {(selectedUniversities.length > 0 || selectedCategory) ? '(Aktif)' : ''}</span>
              </button>

              {/* Sort Dropdown */}
              <div className="w-44">
                <CustomDropdown
                  value={sortBy}
                  onChange={(val) => { setSortBy(val); setPage(1); }}
                  options={[
                    { value: 'latest', label: 'Terbaru' },
                    { value: 'price_asc', label: 'Harga: Terendah' },
                    { value: 'price_desc', label: 'Harga: Tertinggi' },
                  ]}
                />
              </div>
            </div>
          </div>

          {/* Active Filter Chips Bar */}
          {(selectedUniversities.length > 0 || selectedCategory || selectedCondition || debouncedSearch) && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#0B0B0C]/10">
              <span className="text-[11px] font-mono uppercase text-[#0B0B0C]/60">Filter aktif:</span>

              {debouncedSearch && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] font-mono bg-[#0B0B0C] text-[#E1BEEF]">
                  "{debouncedSearch}"
                  <button type="button" onClick={() => setSearchTerm('')} className="cursor-pointer"><XClose className="w-3 h-3" /></button>
                </span>
              )}

              {selectedCategory && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] font-mono bg-[#5E369C] text-[#FAF7FC]">
                  {categories.find(c => String(c.id) === String(selectedCategory))?.name || 'Kategori'}
                  <button type="button" onClick={() => setSelectedCategory('')} className="cursor-pointer"><XClose className="w-3 h-3" /></button>
                </span>
              )}

              {selectedCondition && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] font-mono bg-[#0B0B0C]/10 text-[#0B0B0C] border border-[#0B0B0C]/20">
                  {selectedCondition === 'new' ? 'Baru' : 'Bekas'}
                  <button type="button" onClick={() => setSelectedCondition('')} className="cursor-pointer"><XClose className="w-3 h-3" /></button>
                </span>
              )}

              {selectedUniversities.map((uniId) => {
                const uni = universities.find(u => u.id === uniId);
                return (
                  <span key={uniId} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] font-mono bg-[#0B0B0C]/10 text-[#0B0B0C] border border-[#0B0B0C]/20">
                    {uni?.name || 'Kampus'}
                    <button type="button" onClick={() => toggleUniversity(uniId)} className="cursor-pointer"><XClose className="w-3 h-3" /></button>
                  </span>
                );
              })}

              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[11px] font-mono uppercase font-bold text-[#E11D48] hover:underline ml-2 cursor-pointer"
              >
                Reset Semua
              </button>
            </div>
          )}
        </div>

        {/* 3. MAIN CONTENT: SIDEBAR FILTER + PRODUCT GRID */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* SIDEBAR FILTER */}
          <aside className={`w-full lg:w-64 bg-white rounded-sm border border-[#0B0B0C]/20 p-5 space-y-6 shrink-0 ${
            showFilterDrawer ? 'block' : 'hidden lg:block'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-[#0B0B0C]/15">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0B0B0C] flex items-center gap-2">
                <FilterLines className="w-4 h-4 text-[#5E369C]" /> Filter Pencarian
              </h3>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[11px] font-mono text-[#0B0B0C]/60 hover:text-[#E11D48] cursor-pointer"
              >
                Reset
              </button>
            </div>

            {/* Filter Kategori */}
            <div>
              <label className="block font-mono text-xs font-bold text-[#0B0B0C] mb-2 uppercase">Kategori</label>
              <CustomDropdown
                placeholder="Semua Kategori"
                value={selectedCategory}
                onChange={(val) => { setSelectedCategory(val); setPage(1); }}
                options={[
                  { value: '', label: 'Semua Kategori' },
                  ...categories
                    .filter(c => listingType === 'all' || c.listing_type === listingType || c.listing_type === 'both')
                    .map(c => ({
                      value: c.id,
                      label: c.name,
                      badge: c.listing_type === 'product' ? 'Barang' : 'Jasa',
                    }))
                ]}
              />
            </div>

            {/* Filter Kondisi */}
            {listingType !== 'service' && (
              <div>
                <label className="block font-mono text-xs font-bold text-[#0B0B0C] mb-2 uppercase">Kondisi Barang</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { setSelectedCondition(selectedCondition === 'used' ? '' : 'used'); setPage(1); }}
                    className={`py-2 px-3 rounded-sm text-xs font-mono uppercase border transition-colors cursor-pointer ${
                      selectedCondition === 'used'
                        ? 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C] font-bold'
                        : 'bg-white text-[#0B0B0C] border-[#0B0B0C]/25 hover:border-[#0B0B0C]'
                    }`}
                  >
                    Bekas
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSelectedCondition(selectedCondition === 'new' ? '' : 'new'); setPage(1); }}
                    className={`py-2 px-3 rounded-sm text-xs font-mono uppercase border transition-colors cursor-pointer ${
                      selectedCondition === 'new'
                        ? 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C] font-bold'
                        : 'bg-white text-[#0B0B0C] border-[#0B0B0C]/25 hover:border-[#0B0B0C]'
                    }`}
                  >
                    Baru
                  </button>
                </div>
              </div>
            )}

            {/* Filter Dropdown Universitas */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="font-mono text-xs font-bold text-[#0B0B0C] flex items-center gap-1.5 uppercase">
                  <Building01 className="w-3.5 h-3.5 text-[#5E369C]" /> Universitas
                </label>
              </div>
              <CustomDropdown
                placeholder="Semua Universitas"
                value={selectedUniversities.length === 1 ? String(selectedUniversities[0]) : ''}
                onChange={(val) => {
                  if (!val) {
                    setSelectedUniversities([]);
                  } else {
                    setSelectedUniversities([Number(val)]);
                  }
                  setPage(1);
                }}
                options={[
                  { value: '', label: 'Semua Universitas' },
                  ...universities.map((uni) => ({
                    value: uni.id,
                    label: uni.name,
                    description: uni.city ? `Kota ${uni.city}` : undefined,
                  }))
                ]}
              />
            </div>

            {/* Filter Multi-Universitas Checkbox */}
            {universities.length > 0 && (
              <div className="pt-2">
                <span className="text-[11px] font-mono text-[#0B0B0C]/60 block mb-2 uppercase">Pilih Kampus Lainnya:</span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {universities.map((uni) => {
                    const isChecked = selectedUniversities.includes(uni.id);
                    return (
                      <label
                        key={uni.id}
                        className={`flex items-center justify-between p-2 rounded-xs text-xs cursor-pointer transition-colors ${
                          isChecked ? 'bg-[#0B0B0C] text-[#E1BEEF] font-bold' : 'text-[#0B0B0C]/75 hover:bg-black/5'
                        }`}
                      >
                        <div className="flex items-center gap-2 overflow-hidden pr-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleUniversity(uni.id)}
                            className="rounded-xs border-[#0B0B0C]/30 text-[#0B0B0C] focus:ring-[#0B0B0C]"
                          />
                          <span className="truncate">{uni.name}</span>
                        </div>
                        {isChecked && <Check className="w-3.5 h-3.5 text-[#E1BEEF] shrink-0" />}
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>

          {/* PRODUCT GRID SECTION */}
          <div className="flex-1 w-full space-y-6">
            {/* Header Jumlah Hasil */}
            <div className="flex items-center justify-between text-xs font-mono text-[#0B0B0C]/70">
              <span>
                Menampilkan <strong className="text-[#0B0B0C]">{products.length}</strong> dari <strong className="text-[#0B0B0C]">{totalItems}</strong> penawaran
              </span>
              {loading && (
                <span className="inline-flex items-center gap-1.5 text-[#5E369C] font-semibold">
                  <RefreshCw01 className="w-3.5 h-3.5 animate-spin" /> Memperbarui...
                </span>
              )}
            </div>

            {/* Loading Skeleton / Empty State / Products Grid */}
            {loading && products.length === 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="bg-white rounded-sm border border-[#0B0B0C]/20 p-4 animate-pulse space-y-3">
                    <div className="w-full h-48 bg-[#F4F4F0] rounded-xs"></div>
                    <div className="h-4 bg-[#F4F4F0] rounded-xs w-3/4"></div>
                    <div className="h-3 bg-[#F4F4F0] rounded-xs w-1/2"></div>
                    <div className="h-6 bg-[#F4F4F0] rounded-xs w-1/3"></div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-sm border border-[#0B0B0C]/20 p-12 text-center space-y-3 shadow-[4px_4px_0px_0px_#0B0B0C]">
                <div className="w-12 h-12 rounded-sm bg-[#0B0B0C] text-[#E1BEEF] flex items-center justify-center mx-auto">
                  <SearchLg className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-lg text-[#0B0B0C]">Tidak Ada Iklan yang Sesuai</h3>
                <p className="text-xs text-[#0B0B0C]/70 max-w-md mx-auto leading-relaxed">
                  Coba sesuaikan kata kunci pencarian Anda atau hapus beberapa filter universitas/kategori.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-4 py-2 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-xs uppercase rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors cursor-pointer"
                  >
                    Reset Filter Pencarian
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                {products.map((item) => (
                  <article
                    key={item.id}
                    onClick={() => handleOpenDetail(item)}
                    className="bg-white rounded-sm border border-[#0B0B0C]/20 overflow-hidden flex flex-col justify-between hover:border-[#0B0B0C] hover:shadow-[5px_5px_0px_0px_#0B0B0C] transition-all duration-200 group cursor-pointer"
                  >
                    <div>
                      {/* Thumbnail Image - Tetap Jelas & Tidak Hilang */}
                      <div className="w-full h-36 bg-[#F4F4F0] relative overflow-hidden border-b border-[#0B0B0C]/10">
                        {item.primary_image_url ? (
                          <img
                            src={item.primary_image_url}
                            alt={formatProductAlt(
                              item.name,
                              item.seller?.profile?.university?.name || item.seller?.profile?.city || item.location
                            )}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#0B0B0C]/30">
                            <Package className="w-10 h-10 opacity-40" />
                          </div>
                        )}

                        {/* Badges: Tipe Listing, Kondisi & Verified */}
                        <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-1">
                          <div className="flex flex-wrap gap-1">
                            <span className={`text-[8px] sm:text-[10px] font-mono uppercase font-bold px-1.5 sm:px-2 py-0.5 rounded-xs flex items-center gap-1 ${
                              item.listing_type === 'product'
                                ? 'bg-[#0B0B0C] text-[#FAF7FC]'
                                : 'bg-[#5E369C] text-[#FAF7FC]'
                            }`}>
                              {item.listing_type === 'product' ? <Package className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> : <Tag01 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />}
                              {item.listing_type === 'product' ? 'Barang' : 'Jasa'}
                            </span>

                            {item.listing_type === 'product' && item.condition && (
                              <span className="text-[8px] sm:text-[10px] font-mono uppercase font-semibold px-1.5 sm:px-2 py-0.5 rounded-xs bg-white text-[#0B0B0C] border border-[#0B0B0C]/20 shadow-xs">
                                {item.condition === 'new' ? 'Baru' : 'Bekas'}
                              </span>
                            )}
                          </div>

                          <span
                            title="Mahasiswa Terverifikasi"
                            className="inline-flex items-center gap-1 text-[8px] sm:text-[9px] font-mono uppercase font-bold px-1.5 sm:px-2 py-0.5 rounded-xs bg-white text-[#0B0B0C] border border-[#0B0B0C]/25 shadow-xs shrink-0"
                          >
                            <CheckCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-600 shrink-0" />
                            <span className="hidden sm:inline">Verified</span>
                          </span>
                        </div>
                      </div>

                      {/* Content Detail */}
                      <div className="p-2.5 sm:p-3 space-y-1">
                        <div className="flex items-center justify-between gap-1.5 text-[8px] sm:text-[9px] font-mono font-bold text-[#0B0B0C]/60 uppercase tracking-wider">
                          <span className="truncate min-w-0">{item.category?.name || 'Umum'}</span>
                          <span className="truncate min-w-0 max-w-[70px] sm:max-w-[90px] text-right flex items-center gap-0.5 text-[#0B0B0C]/70 shrink-0">
                            <MarkerPin01 className="w-2.5 h-2.5 shrink-0 text-[#0B0B0C]/50" />
                            <span className="truncate">{item.seller?.profile?.city || item.location || 'Indonesia'}</span>
                          </span>
                        </div>

                        <h3 className="font-display font-bold text-xs sm:text-sm leading-snug text-[#0B0B0C] truncate group-hover:text-[#5E369C] transition-colors">
                          {item.name}
                        </h3>

                        <p className="text-[10px] sm:text-[11px] text-[#0B0B0C]/70 line-clamp-1 leading-relaxed">
                          {item.description}
                        </p>

                        <div className="pt-0.5 sm:pt-1">
                          <div className="font-mono font-bold text-xs sm:text-sm text-[#0B0B0C] truncate">
                            Rp {Number(item.price).toLocaleString('id-ID')}
                            {item.listing_type === 'service' && item.service_duration && (
                              <span className="text-[9px] font-normal text-[#0B0B0C]/60"> / {item.service_duration}</span>
                            )}
                            {item.listing_type === 'service' && item.pricing_type === 'starting_from' && (
                              <span className="text-[9px] font-normal text-[#0B0B0C]/60"> (Mulai dari)</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer: Penjual & Tombol Chat WA */}
                    <div className="p-2.5 sm:p-3 pt-2 border-t border-[#0B0B0C]/10 bg-[#F4F4F0]/60 flex items-center justify-between gap-1.5">
                      <div className="overflow-hidden min-w-0">
                        <div className="flex items-center gap-1">
                          <p className="text-[10px] sm:text-[11px] font-semibold text-[#0B0B0C] truncate">{item.seller?.name || 'Mahasiswa'}</p>
                          <span title="Mahasiswa Terverifikasi" className="inline-flex shrink-0">
                            <CheckCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-600" />
                          </span>
                        </div>
                        <p className="text-[8px] sm:text-[9px] font-mono text-[#0B0B0C]/60 flex items-center gap-0.5 mt-0.5 min-w-0">
                          <Building01 className="w-2.5 h-2.5 text-[#0B0B0C]/40 shrink-0" />
                          <span className="truncate">{item.seller?.profile?.university?.name || 'Mahasiswa Terverifikasi'}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleChatWhatsApp(item);
                        }}
                        className="shrink-0 text-[9px] sm:text-[10px] font-mono uppercase font-bold px-2 py-1 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white rounded-sm border border-[#0B0B0C] transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <MessageCircle01 className="w-3 h-3" />
                        <span>WA</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* SKELETON LOADING KETIKA SCROLL MENTOK KE BAWAH (LOAD MORE) */}
            {loadingMore && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 pt-2">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="bg-white rounded-sm border border-[#0B0B0C]/20 p-4 animate-pulse space-y-3">
                    <div className="w-full h-44 bg-[#F4F4F0] rounded-xs"></div>
                    <div className="flex justify-between items-center">
                      <div className="h-3 bg-[#F4F4F0] rounded w-1/4"></div>
                      <div className="h-3 bg-[#F4F4F0] rounded w-1/4"></div>
                    </div>
                    <div className="h-4 bg-[#F4F4F0] rounded w-3/4"></div>
                    <div className="h-3 bg-[#F4F4F0] rounded w-full"></div>
                    <div className="h-3 bg-[#F4F4F0] rounded w-2/3"></div>
                    <div className="h-6 bg-[#F4F4F0] rounded w-1/3 pt-2"></div>
                    <div className="pt-3 border-t border-[#0B0B0C]/10 flex justify-between items-center">
                      <div className="h-3 bg-[#F4F4F0] rounded w-1/3"></div>
                      <div className="h-7 bg-[#F4F4F0] rounded-xs w-20"></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* INFINITE SCROLL SENTINEL TRIGGER */}
            <div ref={bottomSentinelRef} className="h-8 w-full flex items-center justify-center">
              {page >= totalPages && products.length > 0 && !loading && !loadingMore && (
                <p className="text-xs font-mono uppercase text-[#0B0B0C]/60 py-6 text-center">
                  Semua penawaran mahasiswa telah ditampilkan ({totalItems} item)
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. MODAL DETAIL PRODUK (EDITORIAL STYLING)                */}
      {/* ========================================================= */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0B0B0C]/70 backdrop-blur-[4px] will-change-transform transition-opacity"
            onClick={() => setSelectedProduct(null)}
          />

          <div className="relative z-10 bg-white rounded-sm max-w-3xl w-full p-4 sm:p-8 my-auto shadow-[6px_6px_0px_0px_#0B0B0C] sm:shadow-[10px_10px_0px_0px_#0B0B0C] border border-[#0B0B0C] max-h-[90vh] overflow-y-auto overflow-x-hidden overscroll-contain transform-gpu [contain:paint]">
            {/* Header Modal */}
            <div className="flex justify-between items-center pb-3 border-b border-[#0B0B0C]/15 mb-4 sm:pb-4 sm:mb-6">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-xs shrink-0 ${
                  selectedProduct.listing_type === 'product'
                    ? 'bg-[#0B0B0C] text-[#FAF7FC]'
                    : 'bg-[#5E369C] text-[#FAF7FC]'
                }`}>
                  {selectedProduct.listing_type === 'product' ? 'Barang Fisik' : 'Jasa / Freelance'}
                </span>
                <span className="text-[11px] sm:text-xs font-mono text-[#0B0B0C]/60 truncate">• {selectedProduct.category?.name || 'Umum'}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="text-[#0B0B0C]/60 hover:text-[#0B0B0C] text-base sm:text-lg font-bold p-1 rounded-sm hover:bg-black/5 transition-colors cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4 sm:gap-8">
              {/* Kolom Kiri: Galeri Foto */}
              {(() => {
                const rawImages = selectedProduct.images && selectedProduct.images.length > 0
                  ? [...selectedProduct.images].sort((a, b) => Number(Boolean(b.is_primary)) - Number(Boolean(a.is_primary)))
                  : selectedProduct.primary_image_url
                    ? [{ id: 0, url: selectedProduct.primary_image_url, is_primary: true }]
                    : [];
                const currentImg = rawImages[activeImageIndex]?.url || rawImages[0]?.url || null;

                return (
                  <div className="space-y-3 min-w-0 flex flex-col items-center">
                    <div className={`${currentImg ? 'w-fit max-w-full' : 'w-full aspect-square'} rounded-sm bg-[#F4F4F0] border border-[#0B0B0C]/20 overflow-hidden relative`}>
                      {currentImg ? (
                        <img
                          src={currentImg}
                          alt={formatProductAlt(
                            selectedProduct.name,
                            selectedProduct.seller?.profile?.university?.name ||
                              selectedProduct.seller?.profile?.city ||
                              selectedProduct.location
                          )}
                          className="block w-auto max-w-full max-h-[360px] sm:max-h-[460px] object-contain"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#0B0B0C]/30">
                          <Package className="w-16 h-16 opacity-30" />
                        </div>
                      )}
                      {selectedProduct.listing_type === 'product' && selectedProduct.condition && (
                        <span className="absolute top-3 left-3 text-[10px] font-mono uppercase font-bold px-2.5 py-0.5 rounded-xs shadow-xs bg-white text-[#0B0B0C] border border-[#0B0B0C]/25">
                          Kondisi: {selectedProduct.condition === 'new' ? 'Baru' : 'Bekas'}
                        </span>
                      )}
                      {rawImages.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setActiveImageIndex((prev) => (prev - 1 + rawImages.length) % rawImages.length)}
                            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-[#0B0B0C]/25 text-[#0B0B0C] flex items-center justify-center hover:bg-[#0B0B0C] hover:text-white transition-colors cursor-pointer shadow-xs"
                            aria-label="Foto sebelumnya"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveImageIndex((prev) => (prev + 1) % rawImages.length)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-[#0B0B0C]/25 text-[#0B0B0C] flex items-center justify-center hover:bg-[#0B0B0C] hover:text-white transition-colors cursor-pointer shadow-xs"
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
                              alt={`${selectedProduct.name} - Foto ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Kolom Kanan: Detail & Info Penjual */}
              <div className="space-y-4 sm:space-y-5 flex flex-col justify-between min-w-0">
                <div className="space-y-2.5 sm:space-y-3">
                  <h2 className="font-display font-bold text-lg sm:text-2xl text-[#0B0B0C] leading-snug">
                    {selectedProduct.name}
                  </h2>

                  <div className="font-mono text-xl sm:text-2xl font-bold text-[#5E369C]">
                    Rp {Number(selectedProduct.price).toLocaleString('id-ID')}
                    {selectedProduct.listing_type === 'service' && selectedProduct.service_duration && (
                      <span className="text-[11px] sm:text-xs font-normal text-[#0B0B0C]/60"> / {selectedProduct.service_duration}</span>
                    )}
                    {selectedProduct.listing_type === 'service' && selectedProduct.pricing_type === 'starting_from' && (
                      <span className="text-[11px] sm:text-xs font-normal text-[#0B0B0C]/60"> (Mulai dari)</span>
                    )}
                  </div>

                  <div className="p-2.5 sm:p-3.5 rounded-sm bg-[#F4F4F0] border border-[#0B0B0C]/15 space-y-1.5 text-[11px] sm:text-xs font-mono">
                    <div className="flex items-center justify-between gap-2 text-[#0B0B0C]/70">
                      <span className="shrink-0">Lokasi:</span>
                      <span className="font-bold text-[#0B0B0C] flex items-center gap-1 min-w-0 text-right">
                        <MarkerPin01 className="w-3.5 h-3.5 text-[#5E369C] shrink-0" />
                        <span className="truncate">
                          {selectedProduct.seller?.profile?.city || selectedProduct.location || 'Indonesia'}
                        </span>
                      </span>
                    </div>
                    {selectedProduct.listing_type === 'product' && (
                      <div className="flex items-center justify-between text-[#0B0B0C]/70">
                        <span>Stok:</span>
                        <span className="font-bold text-[#0B0B0C]">Tersedia</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="font-mono text-xs font-bold text-[#0B0B0C] uppercase tracking-wider mb-1">Deskripsi</h4>
                    <p className="text-xs text-[#0B0B0C]/75 leading-relaxed whitespace-pre-line max-h-40 overflow-y-auto pr-1">
                      {selectedProduct.description}
                    </p>
                  </div>
                </div>

                {/* Card Penjual & Aksi */}
                <div className="space-y-3 pt-3 border-t border-[#0B0B0C]/15">
                  <div className="p-3 rounded-sm bg-[#F4F4F0] border border-[#0B0B0C]/15 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <div className="w-10 h-10 rounded-xs bg-[#0B0B0C] text-[#E1BEEF] flex items-center justify-center font-bold text-sm shrink-0">
                        {selectedProduct.seller?.name ? selectedProduct.seller.name.charAt(0).toUpperCase() : 'M'}
                      </div>
                      <div className="overflow-hidden">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-[#0B0B0C] truncate">{selectedProduct.seller?.name}</p>
                          <span title="Mahasiswa Terverifikasi" className="inline-flex shrink-0">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-[#0B0B0C]/60 truncate">
                          {selectedProduct.seller?.profile?.university?.name || 'Mahasiswa Terverifikasi'}
                        </p>
                      </div>
                    </div>
                    {selectedProduct.seller?.id && (
                      <button
                        type="button"
                        onClick={() => {
                          const sellerId = selectedProduct.seller?.id;
                          setSelectedProduct(null);
                          onNavigate(`/toko/${sellerId}`);
                        }}
                        className="text-[10px] font-mono uppercase font-bold px-2.5 py-1.5 rounded-xs bg-white text-[#5E369C] border border-[#5E369C]/35 hover:bg-[#5E369C] hover:text-white transition-colors shrink-0 cursor-pointer"
                      >
                        Lihat Toko &rarr;
                      </button>
                    )}
                  </div>

                  {/* Tombol Hubungi WhatsApp & Tombol Laporkan Iklan */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="flex-1 bg-[#0B0B0C] hover:bg-[#5E369C] text-[#E1BEEF] hover:text-white font-mono font-bold text-xs py-2.5 rounded-sm border border-[#0B0B0C] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      onClick={() => handleChatWhatsApp(selectedProduct)}
                    >
                      <MessageCircle01 className="w-4 h-4 mr-1" /> Hubungi via WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowReportModal(true)}
                      className="px-3 py-2.5 rounded-sm border border-[#0B0B0C]/20 hover:border-rose-400 text-[#0B0B0C]/60 hover:text-rose-600 hover:bg-rose-50/50 transition-colors flex items-center gap-1.5 text-xs font-mono uppercase cursor-pointer"
                      title="Laporkan iklan yang melanggar"
                    >
                      <Flag01 className="w-4 h-4" />
                      <span className="hidden sm:inline">Laporkan</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6. SUB-MODAL LAPORKAN IKLAN (COMMUNITY REPORTING)         */}
      {/* ========================================================= */}
      {showReportModal && selectedProduct && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs will-change-transform"
            onClick={() => setShowReportModal(false)}
          />

          <div className="relative z-10 bg-white rounded-sm max-w-lg w-full p-6 sm:p-7 shadow-[8px_8px_0px_0px_#0B0B0C] border border-[#0B0B0C] transform-gpu [contain:paint]">
            <div className="flex justify-between items-center pb-3 border-b border-[#0B0B0C]/15 mb-4">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h3 className="font-display font-bold text-base text-[#0B0B0C]">Laporkan Iklan Ini</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="text-[#0B0B0C]/60 hover:text-[#0B0B0C] text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#0B0B0C]/70 mb-4 leading-relaxed">
              Bantu kami menjaga ekosistem jual beli mahasiswa yang aman dan jujur. Laporan Anda akan diperiksa oleh Superadmin Jualin.
            </p>

            {reportStatusMsg && (
              <div className={`p-3 rounded-xs text-xs mb-4 font-mono font-semibold border ${
                reportStatusMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-rose-50 text-rose-800 border-rose-300'
              }`}>
                {reportStatusMsg.text}
              </div>
            )}

            <form onSubmit={handleSubmitReport} className="space-y-4">
              <div>
                <label className="block font-mono text-xs font-bold text-[#0B0B0C] mb-1.5 uppercase">
                  Kategori Pelanggaran <span className="text-rose-500">*</span>
                </label>
                <CustomDropdown
                  value={reportCategory}
                  onChange={(val) => setReportCategory(val)}
                  options={[
                    { value: 'fraud_scam', label: 'Indikasi Penipuan / Fake Seller', description: 'Barang tidak sesuai, rekening mencurigakan' },
                    { value: 'prohibited_item', label: 'Barang Terlarang / Berbahaya', description: 'Narkoba, senjata tajam, materi bajakan/ilegal' },
                    { value: 'academic_dishonesty', label: 'Pelanggaran Kode Etik Akademik', description: 'Jasa joki ujian, tesis/skripsi terlarang' },
                    { value: 'fake_price_spam', label: 'Harga Palsu / Spam Iklan', description: 'Harga tipuan 0 atau spam posting berulang' },
                    { value: 'inappropriate_content', label: 'Konten Tidak Pantas / SARA', description: 'Kata-kata kasar atau konten pornografi' },
                    { value: 'other', label: 'Lainnya', description: 'Keluhan di luar opsi di atas' },
                  ]}
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-bold text-[#0B0B0C] mb-1.5 uppercase">
                  Uraian Alasan / Bukti <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Jelaskan detail pelanggaran atau kronologi mencurigakan (minimal 10 karakter)..."
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-sm border border-[#0B0B0C]/25 text-xs text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C]"
                />
              </div>

              <div className="pt-2 border-t border-[#0B0B0C]/15 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 font-mono text-xs uppercase text-[#0B0B0C]/70 hover:text-[#0B0B0C] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submittingReport}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-mono text-xs uppercase font-bold rounded-sm cursor-pointer disabled:opacity-50"
                >
                  {submittingReport ? 'Mengirim...' : 'Kirim Laporan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
