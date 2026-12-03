import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TextParallaxContent } from '../components/ui/text-parallax-content-scroll';
import api from '../api/client';

const sectionFadeProps = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.55, ease: 'easeOut' as const },
};

interface SellerLandingProps {
  onNavigate: (path: string) => void;
  onActivated?: (user: any) => void;
}

interface ProductCard {
  id: number;
  category: 'elektronik' | 'buku' | 'jasa' | 'kos';
  campus: string;
  categoryLabel: string;
  title: string;
  desc: string;
  price: string;
  campusBadgeStyle: 'accent' | 'ink';
}

const SAMPLE_PRODUCTS: ProductCard[] = [
  {
    id: 1,
    category: 'elektronik',
    campus: 'ITB BANDUNG',
    categoryLabel: 'ELEKTRONIK',
    title: 'Keyboard Mechanical Ajazz AK820 Switch Red',
    desc: 'Pemakaian 4 bulan, fullset dus & kabel. Cocok buat ngoding tugas akhir.',
    price: 'Rp 385.000',
    campusBadgeStyle: 'accent',
  },
  {
    id: 2,
    category: 'buku',
    campus: 'UI DEPOK',
    categoryLabel: 'BUKU & MODUL',
    title: 'Bundling 3 Buku Algoritma & Struktur Data',
    desc: 'Original, tidak ada coretan stabilo. Bonus catatan rangkuman UAS semester 3.',
    price: 'Rp 160.000',
    campusBadgeStyle: 'ink',
  },
  {
    id: 3,
    category: 'jasa',
    campus: 'UGM YOGYA',
    categoryLabel: 'JASA',
    title: 'Jasa Proofreading Abstrak & Translate Jurnal',
    desc: 'Dikerjakan mahasiswa Sastra Inggris semester 7. Pengerjaan cepat 24 jam.',
    price: 'Rp 45.000',
    campusBadgeStyle: 'accent',
  },
  {
    id: 4,
    category: 'kos',
    campus: 'UNPAD JATINANGOR',
    categoryLabel: 'KOS',
    title: 'Meja Belajar Lipat Kayu Minimalis 100x50cm',
    desc: 'Jual cepat karena mau pindah wisuda. Kokoh, muat dual monitor.',
    price: 'Rp 210.000',
    campusBadgeStyle: 'ink',
  },
  {
    id: 5,
    category: 'elektronik',
    campus: 'ITS SURABAYA',
    categoryLabel: 'ELEKTRONIK',
    title: 'Pen Tablet Huion H640P + Cadangan Nib',
    desc: 'Sangat normal, biasa dipakai anotasi PDF kuliah dan gambar sketsa.',
    price: 'Rp 320.000',
    campusBadgeStyle: 'accent',
  },
  {
    id: 6,
    category: 'jasa',
    campus: 'TELKOM UNIV',
    categoryLabel: 'JASA',
    title: 'Jasa Foto Wisuda & Dokumentasi Event Kampus',
    desc: 'Paket 2 jam termasuk 30 foto edit warna + semua file mentah via GDrive.',
    price: 'Rp 250.000',
    campusBadgeStyle: 'ink',
  },
];

export const SellerLanding: React.FC<SellerLandingProps> = ({ onNavigate, onActivated }) => {
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [scrollY, setScrollY] = useState<number>(0);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activatingFree, setActivatingFree] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const getCardMotionProps = (direction: 'left' | 'right', delay = 0) => ({
    initial: isMobile
      ? { opacity: 0, x: direction === 'left' ? -48 : 48 }
      : { opacity: 0, y: 28 },
    whileInView: isMobile ? { opacity: 1, x: 0 } : { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.55, delay, ease: 'easeOut' as const },
  });
  const [dynamicPlans, setDynamicPlans] = useState<
    Array<{
      id?: number;
      name: string;
      slug: string;
      price: number;
      listing_quota: number;
      bonus_boost_quantity: number;
      bonus_boost_duration_days: number;
      is_owned_or_lower?: boolean;
      upgrade_price?: number;
    }>
  >([]);

  useEffect(() => {
    const loadPlans = async () => {
      try {
        if (api.getToken()) {
          const res = await api.get<{ plans: any[] }>('/seller/plans');
          if (res?.plans?.length) {
            setDynamicPlans(res.plans);
            return;
          }
        }
      } catch {
        // Fallback ke public endpoint jika belum jadi seller atau token invalid
      }

      try {
        const res = await api.get<{ plans: any[] }>('/seller-plans');
        if (res?.plans?.length) {
          setDynamicPlans(res.plans);
        }
      } catch {
        // Fallback ke daftar paket default jika API belum tersedia
      }
    };

    loadPlans();
  }, []);

  const handleStartSelling = async () => {
    if (!api.getToken()) {
      onNavigate('/register');
      return;
    }

    const currentUser = api.getUser();
    const isAlreadySeller = Boolean(
      currentUser?.seller_account ||
      currentUser?.sellerAccount ||
      currentUser?.roles?.some((r: any) => r.name === 'seller')
    );

    if (isAlreadySeller) {
      onNavigate('/seller/dashboard');
      return;
    }

    try {
      setActivatingFree(true);
      const res = await api.post<{ message: string; user?: any }>('/seller/activate-free', {});
      if (res?.user) {
        api.setUser(res.user);
        onActivated?.(res.user);
      }
      sessionStorage.setItem(
        'global_snackbar',
        JSON.stringify({
          type: 'success',
          text: res?.message || 'Toko Starter gratis (5 listing) berhasil diaktifkan!',
        })
      );
      onNavigate('/seller/dashboard');
    } catch {
      onNavigate('/seller/dashboard');
    } finally {
      setActivatingFree(false);
    }
  };

  // Top Scroll Progress Bar & Parallax Scroll Position
  useEffect(() => {
    let rafId: number | null = null;

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (currentScrollY / docHeight) * 100 : 0;
        setScrollProgress(progress);
        setScrollY(currentScrollY);
        rafId = null;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  // Filtered Products
  const filteredProducts = SAMPLE_PRODUCTS.filter((item) => {
    const matchesFilter = activeFilter === 'all' || item.category === activeFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.campus.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="font-sans antialiased bg-[#F4F4F0] text-[#0B0B0C] selection:bg-[#5E369C] selection:text-[#FAF7FC] min-h-screen overflow-x-clip">
      {/* 1. TOP SCROLL PROGRESS */}
      <div
        className="fixed top-0 left-0 h-[3px] bg-[#5E369C] z-50 transition-all duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      

      {/* 3. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#0B0B0C]/15">
        {/* Parallax Grid Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-24 inset-x-0 will-change-transform"
          style={{
            backgroundSize: '40px 40px',
            backgroundImage:
              'linear-gradient(to right, rgba(11, 11, 12, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 11, 12, 0.05) 1px, transparent 1px)',
            transform: `translate3d(0, ${Math.min(scrollY * 0.25, 160)}px, 0)`,
          }}
        />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <div
            className="lg:col-span-7 space-y-7 will-change-transform"
            style={{
              transform: `translate3d(0, ${Math.max(scrollY * -0.06, -36)}px, 0)`,
            }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#0B0B0C] text-[#F4F4F0] font-mono text-xs rounded-sm">
              <span>TERVERIFIKASI MAHASISWA AKTIF SE-INDONESIA</span>
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[64px] leading-[1.03] tracking-tight text-[#0B0B0C]">
              Jual beli kebutuhan kuliah,{' '}
              <span className="bg-[#5E369C] text-[#FAF7FC] px-2 inline-block">
                langsung
              </span>{' '}
              antar mahasiswa.
            </h1>

            <p className="text-base sm:text-lg text-[#0B0B0C]/70 max-w-xl leading-relaxed">
              Satu platform untuk mencari barang preloved, buku referensi, perlengkapan kos, hingga jasa mahasiswa lintas kampus. Aman, tanpa perantara ribet, dan bisa COD langsung di area kampus.
            </p>

            {/* Search / Quick Action */}
            <div className="flex flex-col sm:flex-row gap-3 max-w-xl pt-2">
              {/* <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Cari MacBook, Kalkulus, Jasa Desain..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-12 pl-4 pr-4 bg-white border border-[#0B0B0C]/25 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C] transition-colors"
                />
              </div> */}
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="h-12 px-6 bg-[#0B0B0C] text-[#E1BEEF] font-semibold text-sm rounded-sm flex items-center justify-center gap-2 hover:bg-[#5E369C] hover:text-white border border-[#0B0B0C] transition-colors shrink-0 cursor-pointer"
              >
                Jelajahi Katalog
                <span>&rarr;</span>
              </button>
            </div>

            {/* Editorial Stats */}
            <div className="pt-6 border-t border-[#0B0B0C]/15 grid grid-cols-3 gap-3 sm:gap-6 max-w-lg">
              <div>
                <p className="font-display font-bold text-xl sm:text-3xl text-[#0B0B0C]">160+</p>
                <p className="text-[10px] sm:text-xs font-mono text-[#0B0B0C]/60 uppercase mt-1">Kampus Bandung</p>
              </div>
              <div>
                <p className="font-display font-bold text-xl sm:text-3xl text-[#5E369C]">GRATIS</p>
                <p className="text-[10px] sm:text-xs font-mono text-[#0B0B0C]/60 uppercase mt-1">Aktivasi Starter</p>
              </div>
              <div>
                <p className="font-display font-bold text-xl sm:text-3xl text-emerald-600">0%</p>
                <p className="text-[10px] sm:text-xs font-mono text-[#0B0B0C]/60 uppercase mt-1">Biaya COD</p>
              </div>
            </div>
          </div>

          {/* Right Live Preview Card */}
          <div
            className="lg:col-span-5 will-change-transform"
            style={{
              transform: `translate3d(0, ${Math.min(scrollY * 0.08, 48)}px, 0)`,
            }}
          >
            <div className="bg-[#0B0B0C] text-[#F4F4F0] p-5 sm:p-6 rounded-sm border border-[#0B0B0C] shadow-[8px_8px_0px_0px_#5E369C]">
              <div className="flex items-center justify-between pb-4 border-b border-white/15">
                <span className="font-mono text-xs text-[#E1BEEF] uppercase tracking-wider font-bold">
                  Aktivitas Terbaru
                </span>
                <span className="font-mono text-[11px] text-white/50">LIVE FEED</span>
              </div>

              <div className="divide-y divide-white/10 mt-2">
                {/* Item 1 */}
                <div className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-block font-mono text-[10px] px-1.5 py-0.5 bg-[#5E369C] text-[#FAF7FC] font-semibold rounded-sm mb-1.5">
                      ITB GANESHA
                    </span>
                    <h3 className="font-display font-semibold text-base text-white">
                      MacBook Air M1 8/256GB Mulus
                    </h3>
                    <p className="text-xs text-white/60 mt-0.5">COD: Perpustakaan Pusat ITB</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono font-semibold text-sm text-[#E1BEEF]">Rp 8.400.000</p>
                    <p className="text-[11px] text-white/40 mt-0.5">2 menit lalu</p>
                  </div>
                </div>

                {/* Item 2 */}
                <div className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-block font-mono text-[10px] px-1.5 py-0.5 bg-white/15 text-[#F4F4F0] rounded-sm mb-1.5">
                      UI DEPOK
                    </span>
                    <h3 className="font-display font-semibold text-base text-white">
                      Buku Kalkulus Purcell Edisi 9
                    </h3>
                    <p className="text-xs text-white/60 mt-0.5">COD: Stasiun UI / Fasilkom</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono font-semibold text-sm text-[#E1BEEF]">Rp 115.000</p>
                    <p className="text-[11px] text-white/40 mt-0.5">14 menit lalu</p>
                  </div>
                </div>

                {/* Item 3 */}
                <div className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-block font-mono text-[10px] px-1.5 py-0.5 bg-white/15 text-[#F4F4F0] rounded-sm mb-1.5">
                      UGM YOGYAKARTA
                    </span>
                    <h3 className="font-display font-semibold text-base text-white">
                      Jasa Desain Pitch Deck &amp; Figma
                    </h3>
                    <p className="text-xs text-white/60 mt-0.5">Remote / Online se-Indonesia</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono font-semibold text-sm text-[#E1BEEF]">Rp 75.000</p>
                    <p className="text-[11px] text-white/40 mt-0.5">31 menit lalu</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/15 flex items-center justify-between text-xs font-mono text-white/60">
                <span>Semua penjual terverifikasi KTM / .ac.id</span>
                <a
                  href="#katalog"
                  className="text-[#E1BEEF] hover:underline"
                >
                  Lihat semua &rarr;
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. UNIVERSITY MARQUEE STRIP */}
      <section className="bg-[#0B0B0C] text-[#F4F4F0] py-4 border-b border-white/10 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-12 font-mono text-xs sm:text-sm tracking-widest uppercase text-white/70 whitespace-nowrap">
          <span>Universitas Indonesia</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Institut Teknologi Bandung</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Gadjah Mada</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Padjadjaran</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Institut Teknologi Sepuluh Nopember</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Telkom University</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Diponegoro</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Brawijaya</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Katolik Parahyangan</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Widyatama</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Pasundan</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Politeknik Negeri Bandung</span><span className="text-[#5E369C] font-bold">&bull;</span>
          {/* Duplicate set for seamless continuous marquee loop */}
          <span>Universitas Indonesia</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Institut Teknologi Bandung</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Gadjah Mada</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Padjadjaran</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Institut Teknologi Sepuluh Nopember</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Telkom University</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Diponegoro</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Brawijaya</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Katolik Parahyangan</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Widyatama</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Universitas Pasundan</span><span className="text-[#5E369C] font-bold">&bull;</span>
          <span>Politeknik Negeri Bandung</span><span className="text-[#5E369C] font-bold">&bull;</span>
        </div>
      </section>

      {/* 5. VALUE PROPOSITION (Dark Editorial Grid) */}
      <motion.section
        id="keunggulan"
        {...sectionFadeProps}
        className="bg-[#0B0B0C] text-[#F4F4F0] py-20 lg:py-28 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14">
            <p className="font-mono text-xs text-[#E1BEEF] uppercase tracking-widest mb-3 font-semibold">
              Kenapa Jualin?
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight text-white">
              Dirancang khusus untuk ekosistem kampus, bukan sekadar marketplace umum.
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 border-t border-l border-white/15">
            {/* Feature 1 */}
            <motion.div
              {...getCardMotionProps('left', 0)}
              className="p-7 sm:p-8 border-r border-b border-white/15 hover:bg-[#141416] transition-colors"
            >
              <span className="font-mono text-xs text-[#E1BEEF] font-bold">01 / KEAMANAN</span>
              <h3 className="font-display font-bold text-xl mt-4 mb-3 text-white">Verifikasi Mahasiswa</h3>
              <p className="text-sm text-white/65 leading-relaxed">
                Terbuka untuk email kampus maupun email pribadi (seperti Gmail). Dilengkapi verifikasi KTM atau profil mahasiswa aktif agar lapak aman dan terpercaya.
              </p>
            </motion.div>

            {/* Feature 2 */}
            <motion.div
              {...getCardMotionProps('right', 0.12)}
              className="p-7 sm:p-8 border-r border-b border-white/15 hover:bg-[#141416] transition-colors"
            >
              <span className="font-mono text-xs text-[#E1BEEF] font-bold">02 / TRANSAKSI</span>
              <h3 className="font-display font-bold text-xl mt-4 mb-3 text-white">Titik COD Kampus</h3>
              <p className="text-sm text-white/65 leading-relaxed">
                Pilih lokasi temu yang aman dan familiar seperti perpustakaan, kantin fakultas, atau gerbang utama tanpa perlu ongkir.
              </p>
            </motion.div>

            {/* Feature 3 */}
            <motion.div
              {...getCardMotionProps('left', 0.24)}
              className="p-7 sm:p-8 border-r border-b border-white/15 hover:bg-[#141416] transition-colors"
            >
              <span className="font-mono text-xs text-[#E1BEEF] font-bold">03 / JANGKAUAN</span>
              <h3 className="font-display font-bold text-xl mt-4 mb-3 text-white">Filter Multi-Kampus</h3>
              <p className="text-sm text-white/65 leading-relaxed">
                Cari barang khusus di kampusmu sendiri, atau perluas pencarian ke kampus lain di kotamu maupun seluruh Indonesia.
              </p>
            </motion.div>

            {/* Feature 4 */}
            <motion.div
              {...getCardMotionProps('right', 0.36)}
              className="p-7 sm:p-8 border-r border-b border-white/15 hover:bg-[#141416] transition-colors"
            >
              <span className="font-mono text-xs text-[#E1BEEF] font-bold">04 / EKONOMI</span>
              <h3 className="font-display font-bold text-xl mt-4 mb-3 text-white">0% Potongan COD</h3>
              <p className="text-sm text-white/65 leading-relaxed">
                Uang hasil jualan 100% masuk ke kantong mahasiswa. Rekber opsional tersedia untuk transaksi kirim luar kota.
              </p>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* 6. INTERACTIVE CATALOG PREVIEW */}
      <motion.section
        id="katalog"
        {...sectionFadeProps}
        className="py-20 lg:py-28 border-b border-[#0B0B0C]/15"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#0B0B0C]/60 mb-2 font-semibold">
                Katalog Pilihan
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#0B0B0C]">
                Sedang Ramai di Kampus
              </h2>
            </div>

            {/* Filter Buttons & Action */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {[
                { key: 'all', label: 'Semua' },
                { key: 'elektronik', label: 'Elektronik' },
                { key: 'buku', label: 'Buku & Modul' },
                { key: 'jasa', label: 'Jasa' },
                { key: 'kos', label: 'Perlengkapan Kos' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveFilter(tab.key)}
                  className={`px-4 py-2 text-xs font-mono uppercase rounded-sm border transition-colors ${
                    activeFilter === tab.key
                      ? 'border-[#0B0B0C] bg-[#0B0B0C] text-[#E1BEEF] font-bold'
                      : 'border-[#0B0B0C]/25 bg-white text-[#0B0B0C] hover:border-[#0B0B0C]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="px-4 py-2 text-xs font-mono font-bold uppercase rounded-sm border border-[#5E369C] text-[#5E369C] hover:bg-[#5E369C] hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                Jelajahi Katalog
                <span>&rarr;</span>
              </button>
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((card) => (
              <article
                key={card.id}
                className="bg-white border border-[#0B0B0C]/20 rounded-sm overflow-hidden hover:border-[#0B0B0C] hover:shadow-[5px_5px_0px_0px_#0B0B0C] transition-all flex flex-col justify-between"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded-sm ${
                        card.campusBadgeStyle === 'accent'
                          ? 'bg-[#5E369C] text-[#FAF7FC]'
                          : 'bg-[#0B0B0C] text-[#F4F4F0]'
                      }`}
                    >
                      {card.campus}
                    </span>
                    <span className="font-mono text-[11px] text-[#0B0B0C]/50 uppercase">
                      {card.categoryLabel}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg leading-snug text-[#0B0B0C]">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[#0B0B0C]/65 mt-2">
                    {card.desc}
                  </p>
                </div>
                <div className="px-6 py-4 bg-[#F4F4F0]/60 border-t border-[#0B0B0C]/10 flex items-center justify-between">
                  <span className="font-mono font-bold text-base text-[#0B0B0C]">{card.price}</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/')}
                    className="text-xs font-medium underline underline-offset-4 cursor-pointer text-[#0B0B0C] hover:text-[#5E369C]"
                  >
                    Detail &rarr;
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 7. HOW IT WORKS */}
      <motion.section
        id="cara-kerja"
        {...sectionFadeProps}
        className="py-20 lg:py-28 border-b border-[#0B0B0C]/15 bg-white"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-xl mb-16">
            <p className="font-mono text-xs uppercase tracking-widest text-[#0B0B0C]/60 mb-2 font-semibold">
              Alur Sederhana
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#0B0B0C]">
              Tiga langkah dari kosan ke rekening.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            <motion.div
              {...getCardMotionProps('left', 0)}
              className="border-t-2 border-[#0B0B0C] pt-6 space-y-3"
            >
              <span className="font-display font-bold text-5xl text-[#0B0B0C]/15 font-mono">01</span>
              <h3 className="font-display font-bold text-xl text-[#0B0B0C]">Daftar Akun Mahasiswa</h3>
              <p className="text-sm text-[#0B0B0C]/70 leading-relaxed">
                Bisa mendaftar menggunakan email kampus (<code className="font-mono text-xs bg-[#F4F4F0] px-1.5 py-0.5 border border-[#0B0B0C]/10 rounded-sm">.ac.id</code>) atau email pribadi (<code className="font-mono text-xs bg-[#F4F4F0] px-1.5 py-0.5 border border-[#0B0B0C]/10 rounded-sm">@gmail.com</code>) lalu pilih asal kampusmu.
              </p>
            </motion.div>

            <motion.div
              {...getCardMotionProps('right', 0.12)}
              className="border-t-2 border-[#0B0B0C] pt-6 space-y-3"
            >
              <span className="font-display font-bold text-5xl text-[#0B0B0C]/15 font-mono">02</span>
              <h3 className="font-display font-bold text-xl text-[#0B0B0C]">Unggah Barang atau Jasa</h3>
              <p className="text-sm text-[#0B0B0C]/70 leading-relaxed">
                Pasang foto jujur, tentukan harga mahasiswa, dan pilih opsi transaksi: COD di kampus atau kirim ekspedisi.
              </p>
            </motion.div>

            <motion.div
              {...getCardMotionProps('left', 0.24)}
              className="border-t-2 border-[#5E369C] pt-6 space-y-3"
            >
              <span className="font-display font-bold text-5xl text-[#5E369C] font-mono">03</span>
              <h3 className="font-display font-bold text-xl text-[#0B0B0C]">Negosiasi &amp; Transaksi Aman</h3>
              <p className="text-sm text-[#0B0B0C]/70 leading-relaxed">
                Chat langsung dengan pembeli, janjian di titik temu kampus, atau gunakan fitur pembayaran aman lintas kota.
              </p>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* 7.5 PRICING: PAKET KAPASITAS & BOOST */}
      <motion.section
        id="harga"
        {...sectionFadeProps}
        className="py-20 lg:py-28 border-b border-[#0B0B0C]/15 bg-[#F4F4F0]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-[#5E369C] mb-2 font-bold">
              Transparansi Harga
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#0B0B0C]">
              Kuota permanen sekali bayar, tanpa biaya langganan bulanan.
            </h2>
            <p className="text-sm text-[#0B0B0C]/70 mt-3 leading-relaxed">
              Mulai berjualan gratis dengan paket Starter untuk 5 listing aktif langsung setelah daftar. Upgrade kapan saja hanya dengan membayar selisih harga paket.
            </p>
          </div>

          {/* Grid Paket Kapasitas Seller */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(dynamicPlans.length > 0
              ? dynamicPlans.map((p, idx) => {
                  const isOwned = Boolean(p.is_owned_or_lower);
                  const isUpgrade = !isOwned && typeof p.upgrade_price === 'number';
                  const displayAmount = isOwned ? 0 : isUpgrade ? Number(p.upgrade_price) : Number(p.price);

                  return {
                    name: p.name,
                    slug: p.slug,
                    price: Number(p.price) === 0 ? 'Gratis' : `Rp ${displayAmount.toLocaleString('id-ID')}`,
                    quota: `${p.listing_quota} Listing Aktif`,
                    bonus:
                      p.bonus_boost_quantity > 0
                        ? `Bonus ${p.bonus_boost_quantity} Boost (${p.bonus_boost_duration_days} Hari)`
                        : 'Tanpa bonus boost',
                    desc: isOwned
                      ? 'Paket ini sudah aktif di akun seller Anda.'
                      : Number(p.price) === 0
                        ? 'Otomatis aktif gratis saat mendaftar akun baru.'
                        : isUpgrade
                          ? `Upgrade hanya bayar selisih Rp ${displayAmount.toLocaleString('id-ID')}.`
                          : 'Kapasitas lebih besar untuk lapak kampus yang berkembang.',
                    highlight: !isOwned && idx === 2,
                    isOwned,
                    isUpgrade,
                    displayAmount,
                  };
                })
              : [
                  {
                    name: 'Starter',
                    slug: 'starter',
                    price: 'Gratis',
                    quota: '5 Listing Aktif',
                    bonus: 'Tanpa bonus boost',
                    desc: 'Otomatis aktif gratis saat mendaftar akun baru.',
                    highlight: false,
                    isOwned: false,
                    isUpgrade: false,
                    displayAmount: 0,
                  },
                  {
                    name: 'Growth',
                    slug: 'growth',
                    price: 'Rp 5.000',
                    quota: '15 Listing Aktif',
                    bonus: 'Bonus 3 Boost (7 Hari)',
                    desc: 'Tambah +10 kuota listing dari Starter & bonus 3x Boost.',
                    highlight: false,
                    isOwned: false,
                    isUpgrade: false,
                    displayAmount: 5000,
                  },
                  {
                    name: 'Business',
                    slug: 'business',
                    price: 'Rp 10.000',
                    quota: '30 Listing Aktif',
                    bonus: 'Bonus 5 Boost (7 Hari)',
                    desc: 'Untuk lapak aktif dengan stok barang atau jasa beragam.',
                    highlight: true,
                    isOwned: false,
                    isUpgrade: false,
                    displayAmount: 10000,
                  },
                  {
                    name: 'Pro',
                    slug: 'pro',
                    price: 'Rp 20.000',
                    quota: '60 Listing Aktif',
                    bonus: 'Bonus 7 Boost (7 Hari)',
                    desc: 'Kapasitas maksimal untuk reseller & agensi mahasiswa.',
                    highlight: false,
                    isOwned: false,
                    isUpgrade: false,
                    displayAmount: 20000,
                  },
                ]
            ).map((plan) => (
              <div
                key={plan.name}
                className={`p-6 rounded-sm border flex flex-col justify-between transition-all ${
                  plan.highlight
                    ? 'bg-[#0B0B0C] text-[#F4F4F0] border-[#0B0B0C] shadow-[5px_5px_0px_0px_#5E369C]'
                    : 'bg-white text-[#0B0B0C] border-[#0B0B0C]/25 hover:border-[#0B0B0C]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className={`font-mono text-xs font-bold uppercase px-2 py-0.5 rounded-xs ${
                      plan.highlight ? 'bg-[#5E369C] text-[#FAF7FC]' : 'bg-[#F4F4F0] text-[#0B0B0C] border border-[#0B0B0C]/15'
                    }`}>
                      {plan.name}
                    </span>
                    {plan.highlight && (
                      <span className="font-mono text-[10px] uppercase text-[#E1BEEF] font-bold">Populer</span>
                    )}
                  </div>

                  <div>
                    <p className="font-display font-bold text-3xl">{plan.price}</p>
                    <p className={`font-mono text-xs mt-1 ${plan.highlight ? 'text-[#E1BEEF]' : 'text-[#5E369C] font-bold'}`}>
                      {plan.quota}
                    </p>
                  </div>

                  <p className={`text-xs leading-relaxed ${plan.highlight ? 'text-white/75' : 'text-[#0B0B0C]/70'}`}>
                    {plan.desc}
                  </p>
                </div>

                <div className={`mt-6 pt-4 border-t ${plan.highlight ? 'border-white/15' : 'border-[#0B0B0C]/15'} space-y-3`}>
                  <p className="font-mono text-[11px] font-semibold">
                    ✓ {plan.bonus}
                  </p>
                  <button
                    type="button"
                    disabled={plan.isOwned || (plan.displayAmount === 0 && activatingFree)}
                    onClick={() => {
                      if (plan.slug === 'starter' || plan.displayAmount === 0) {
                        handleStartSelling();
                        return;
                      }
                      onNavigate(
                        plan.isUpgrade
                          ? `/seller/payment?plan=${plan.slug}&type=upgrade&amount=${plan.displayAmount}`
                          : `/seller/payment?plan=${plan.slug}&type=upgrade&amount=${plan.displayAmount}`
                      );
                    }}
                    className={`w-full py-2.5 font-mono text-xs font-bold uppercase rounded-sm border transition-colors ${
                      plan.isOwned
                        ? 'bg-[#0B0B0C]/10 text-[#0B0B0C]/50 border-[#0B0B0C]/20 cursor-not-allowed'
                        : plan.highlight
                          ? 'bg-[#E1BEEF] text-[#0B0B0C] border-[#E1BEEF] hover:bg-white cursor-pointer'
                          : 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C] hover:bg-[#5E369C] hover:text-white cursor-pointer'
                    }`}
                  >
                    {plan.isOwned
                      ? 'Paket Aktif'
                      : plan.slug === 'starter' || plan.displayAmount === 0
                        ? activatingFree
                          ? 'Mengaktifkan...'
                          : 'Aktifkan Gratis'
                        : plan.isUpgrade
                          ? `Upgrade ke ${plan.name}`
                          : `Pilih ${plan.name}`}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Paket Boost Terpisah */}
          <div className="bg-white border border-[#0B0B0C]/25 rounded-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#0B0B0C]/15">
              <div>
                <h3 className="font-display font-bold text-xl text-[#0B0B0C]">Paket Product Boost (Opsional)</h3>
                <p className="text-xs text-[#0B0B0C]/65 mt-0.5">
                  Tingkatkan visibilitas listing Anda di bagian atas hasil pencarian katalog dengan label Dipromosikan.
                </p>
              </div>
              <span className="font-mono text-[10px] uppercase font-bold px-2.5 py-1 bg-[#F4F4F0] border border-[#0B0B0C]/20 rounded-sm self-start sm:self-auto">
                Pembelian Terpisah
              </span>
            </div>

            <div className="grid sm:grid-cols-3 gap-5">
              {[
                { name: 'Boost Basic', price: 'Rp 2.000', detail: '1 Listing • 3 Hari' },
                { name: 'Boost Plus', price: 'Rp 5.000', detail: '1 Listing • 7 Hari' },
                { name: 'Boost Bundle', price: 'Rp 10.000', detail: '3 Listing • 7 Hari' },
              ].map((boost) => (
                <div key={boost.name} className="p-4 bg-[#F4F4F0] border border-[#0B0B0C]/20 rounded-sm flex items-center justify-between">
                  <div>
                    <p className="font-display font-bold text-sm text-[#0B0B0C]">{boost.name}</p>
                    <p className="font-mono text-[11px] text-[#0B0B0C]/65 mt-0.5">{boost.detail}</p>
                  </div>
                  <span className="font-mono font-bold text-sm text-[#5E369C]">{boost.price}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* 8. FULL-BLEED EDITORIAL CTA */}
      <motion.section
        id="mulai"
        {...sectionFadeProps}
        className="bg-[#5E369C] text-[#FAF7FC] py-20 lg:py-24 border-b border-[#0B0B0C]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest font-semibold text-[#E1BEEF]">
              Dari Mahasiswa Untuk Mahasiswa
            </p>
            <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-tight leading-[1.05] text-white">
              Punya barang nganggur di kosan? Jualin sekarang.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleStartSelling}
              disabled={activatingFree}
              className="px-7 py-4 bg-[#0B0B0C] text-[#E1BEEF] font-semibold text-sm rounded-sm hover:bg-black transition-colors cursor-pointer"
            >
              {activatingFree ? 'Memproses...' : 'Mulai Jualan Gratis Sekarang →'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="px-7 py-4 bg-transparent text-white border-2 border-white/60 hover:border-white font-semibold text-sm rounded-sm hover:bg-white/10 transition-colors"
            >
              Lihat Katalog
            </button>
          </div>
        </div>
      </motion.section>
    </div>
  );
};

export default SellerLanding;
