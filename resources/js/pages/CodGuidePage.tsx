import React from 'react';

interface CodGuidePageProps {
  onNavigate: (path: string) => void;
}

const COD_STEPS = [
  {
    step: '01',
    title: 'Verifikasi Profil & Lokasi Kampus',
    desc: 'Pastikan Anda berkomunikasi dengan penjual melalui nomor WhatsApp yang tertera di katalog dan periksa nama kampus/kota domisili penjual sebelum menyepakati pertemuan.',
  },
  {
    step: '02',
    title: 'Pilih Titik Temu Ramai & Terang',
    desc: 'Lakukan Cash on Delivery (COD) di area publik kampus pada jam aktif, seperti perpustakaan pusat, kantin fakultas, lobi gedung kuliah, atau pos satpam gerbang utama. Hindari lokasi sepi atau malam hari.',
  },
  {
    step: '03',
    title: 'Cek Kondisi Barang Sebelum Membayar',
    desc: 'Uji fungsi barang elektronik, kelengkapan aksesoris, atau kondisi fisik buku secara langsung di tempat. Lakukan pembayaran tunai atau transfer/QRIS setelah barang dipastikan sesuai deskripsi.',
  },
  {
    step: '04',
    title: 'Simpan Bukti Chat & Laporkan Kejanggalan',
    desc: 'Simpan riwayat percakapan WhatsApp sebagai bukti kesepakatan. Jika menemukan indikasi penipuan atau barang tidak sesuai, segera gunakan tombol Laporkan Produk agar ditindaklanjuti oleh Admin.',
  },
];

export const CodGuidePage: React.FC<CodGuidePageProps> = ({ onNavigate }) => {
  return (
    <div
      className="min-h-[calc(100vh-76px)] bg-[#F4F4F0] text-[#0B0B0C] py-10 sm:py-14 px-5 sm:px-8"
      style={{
        backgroundSize: '40px 40px',
        backgroundImage:
          'linear-gradient(to right, rgba(11, 11, 12, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 11, 12, 0.05) 1px, transparent 1px)',
      }}
    >
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="pb-6 border-b border-[#0B0B0C]/15">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="font-mono text-xs font-bold uppercase text-[#5E369C] hover:text-[#0B0B0C] flex items-center gap-1.5 transition-colors mb-4 cursor-pointer"
          >
            &larr; Kembali ke Katalog
          </button>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-[11px] uppercase tracking-wider rounded-sm mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>Keamanan Transaksi</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0C] tracking-tight">
            Panduan COD Aman di Kampus
          </h1>
          <p className="text-sm text-[#0B0B0C]/65 mt-2">
            Ikuti 4 langkah praktis berikut agar transaksi tatap muka antar mahasiswa berjalan aman, nyaman, dan bebas ongkir.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {COD_STEPS.map((item) => (
            <div
              key={item.step}
              className="bg-white p-6 rounded-sm border border-[#0B0B0C] shadow-[4px_4px_0px_0px_#5E369C] space-y-3"
            >
              <span className="font-mono text-2xl font-bold text-[#5E369C] block">
                {item.step}
              </span>
              <h2 className="font-display text-lg font-bold text-[#0B0B0C]">{item.title}</h2>
              <p className="text-xs sm:text-sm text-[#0B0B0C]/70 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="p-5 bg-[#FFFBEB] border border-[#F59E0B] rounded-sm text-xs sm:text-sm text-[#92400E] leading-relaxed">
          <strong>Tips Tambahan:</strong> Jangan pernah mentransfer uang muka (DP) kepada penjual yang belum Anda temui secara langsung jika masih berada di kampus/kota yang sama.
        </div>
      </div>
    </div>
  );
};
