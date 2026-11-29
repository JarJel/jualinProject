import React from 'react';
import { Card, CardBody, Badge, Button, EmptyState } from '../components/ui';

interface PurchaseHistoryProps {
  onNavigate: (path: string) => void;
}

export const PurchaseHistory: React.FC<PurchaseHistoryProps> = ({ onNavigate }) => {
  // Model Transaksi Jualin: Transaksi langsung antara pembeli dan penjual via kontak WhatsApp (di luar platform)
  // Halaman ini mencatat riwayat produk yang pernah dihubungi calon pembeli & riwayat aktivasi seller
  const mockActivities = [
    {
      id: 1,
      title: 'Aktivasi Hak Seller Jualin',
      date: '24 Nov 2026',
      amount: 1000,
      type: 'Aktivasi Seller',
      status: 'pending',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1235]">Riwayat Transaksi & Pembelian</h1>
        <p className="text-xs sm:text-sm text-[#6E5D85] mt-1">
          Catatan pembayaran resmi platform dan daftar kontak barang/jasa yang pernah Anda minati
        </p>
      </div>

      {mockActivities.length > 0 ? (
        <div className="space-y-4">
          {mockActivities.map((item) => (
            <Card key={item.id} className="p-5 sm:p-6">
              <CardBody className="p-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="purple">{item.type}</Badge>
                    <span className="text-xs text-[#6E5D85]">{item.date}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#1F1235]">{item.title}</h3>
                  <p className="text-xs text-[#6E5D85] mt-0.5">Biaya Aktivasi Seumur Hidup Mahasiswa</p>
                </div>

                <div className="flex items-center sm:flex-col items-end gap-3 w-full sm:w-auto justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-[#EAE2F2]">
                  <span className="text-base font-black text-[#5E369C]">
                    Rp {item.amount.toLocaleString('id-ID')}
                  </span>
                  <Badge variant={item.status === 'approved' ? 'success' : 'warning'}>
                    {item.status === 'approved' ? 'Selesai' : 'Sedang Ditinjau'}
                  </Badge>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Belum Ada Riwayat"
          description="Anda belum memiliki transaksi pembayaran atau penawaran yang dihubungi."
          action={
            <Button variant="primary" onClick={() => onNavigate('/')}>
              Mulai Eksplorasi Katalog
            </Button>
          }
        />
      )}
    </div>
  );
};
