import React from 'react';

interface TermsPageProps {
  onNavigate: (path: string) => void;
}

const TERMS_SECTIONS = [
  {
    number: '01',
    title: 'Ketentuan Umum & Kelayakan Akun',
    items: [
      'Platform Jualin ditujukan bagi mahasiswa dan civitas akademika di Indonesia untuk transaksi jual beli barang kebutuhan kuliah serta jasa mahasiswa.',
      'Pengguna wajib mendaftar menggunakan alamat email yang valid dan menyelesaikan verifikasi OTP. Data profil dan dokumen KTM (jika diunggah) harus merupakan data asli milik sendiri.',
      'Setiap pengguna bertanggung jawab penuh atas keamanan kredensial akun serta seluruh aktivitas yang dilakukan melalui akun tersebut.',
    ],
  },
  {
    number: '02',
    title: 'Peran Platform & Transaksi Antar Pengguna (0% Komisi)',
    items: [
      'Jualin berperan sebagai etalase dan media penghubung antara penjual (seller) dan pembeli melalui kontak WhatsApp serta titik temu (COD) di lingkungan kampus.',
      'Jualin tidak memungut potongan komisi transaksi (0%) dari hasil penjualan barang maupun jasa.',
      'Segala kesepakatan harga, pengecekan kondisi barang, metode pembayaran transaksi, dan pengiriman di luar platform merupakan tanggung jawab langsung antara penjual dan pembeli.',
    ],
  },
  {
    number: '03',
    title: 'Kewajiban Penjual, Kuota Listing & Product Boost',
    items: [
      'Penjual wajib melengkapi Nomor WhatsApp aktif dan Lokasi Kampus/Kota pada Pengaturan Profil Seller sebelum dapat mengunggah produk atau jasa.',
      'Penjual wajib menggunakan foto asli/jujur, mencantumkan harga yang wajar dan transparan, serta menjelaskan kondisi barang secara akurat.',
      'Biaya aktivasi akun seller, selisih upgrade paket kuota listing permanen, dan pembelian kredit Product Boost yang telah divalidasi oleh Admin bersifat final dan tidak dapat dikembalikan (non-refundable).',
    ],
  },
  {
    number: '04',
    title: 'Barang & Jasa yang Dilarang',
    items: [
      'Dilarang memperjualbelikan barang ilegal, barang hasil tindak kejahatan, produk bajakan/palsu, narkotika, obat-obatan terlarang, minuman keras, maupun senjata tajam/api.',
      'Dilarang menawarkan konten pornografi, skema penipuan, perjudian, serta jasa yang melanggar integritas akademik (seperti joki ujian atau pemalsuan dokumen resmi).',
    ],
  },
  {
    number: '05',
    title: 'Moderasi, Pelaporan Komunitas & Sanksi',
    items: [
      'Pengguna dapat melaporkan iklan atau akun yang mencurigakan melalui fitur Laporkan Produk pada halaman katalog.',
      'Tim Admin dan Superadmin Jualin berhak menurunkan (takedown) iklan, menolak bukti pembayaran yang tidak valid/tidak terbaca, atau menangguhkan (suspend) akun yang melanggar ketentuan.',
    ],
  },
  {
    number: '06',
    title: 'Privasi Data & Dokumen Verifikasi',
    items: [
      'Nomor WhatsApp yang dicantumkan oleh seller ditampilkan pada katalog publik agar calon pembeli dapat menghubungi penjual secara langsung.',
      'Dokumen verifikasi seperti foto Kartu Tanda Mahasiswa (KTM) dan bukti transfer hanya digunakan untuk proses validasi internal oleh tim Admin Jualin dan tidak dibagikan ke pihak ketiga.',
    ],
  },
];

export const TermsPage: React.FC<TermsPageProps> = ({ onNavigate }) => {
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
            <span className="w-1.5 h-1.5 rounded-full bg-[#5E369C]"></span>
            <span>Legal &amp; Aturan Komunitas</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0C] tracking-tight">
            Syarat &amp; Ketentuan Jualin
          </h1>
          <p className="text-sm text-[#0B0B0C]/65 mt-2">
            Diperbarui terakhir: 30 November 2026 &bull; Berlaku bagi seluruh pengguna dan seller mahasiswa di platform Jualin.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-sm border border-[#0B0B0C] shadow-[6px_6px_0px_0px_#5E369C] space-y-8">
          {TERMS_SECTIONS.map((sec) => (
            <section key={sec.number} className="space-y-3 pb-6 border-b border-[#0B0B0C]/10 last:border-b-0 last:pb-0">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold px-2 py-0.5 bg-[#0B0B0C] text-[#E1BEEF] rounded-xs">
                  {sec.number}
                </span>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B0B0C]">
                  {sec.title}
                </h2>
              </div>
              <ul className="space-y-2 pl-4 list-disc text-sm text-[#0B0B0C]/75 leading-relaxed">
                {sec.items.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
