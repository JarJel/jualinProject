import React, { useState, useEffect } from 'react';
import { Card, CardBody, Badge, Button, EmptyState } from '../components/ui';
import api from '../api/client';

interface PurchaseHistoryProps {
  onNavigate: (path: string) => void;
}

interface PaymentRecord {
  id: number;
  invoice_number: string;
  amount: number;
  payment_type?: string;
  payment_status: 'pending' | 'approved' | 'rejected';
  submitted_at: string;
}

export const PurchaseHistory: React.FC<PurchaseHistoryProps> = ({ onNavigate }) => {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await api.get<{ latest_payment?: PaymentRecord | null }>('/seller/activation/status');
        if (res?.latest_payment) {
          setPayments([res.latest_payment]);
        }
      } catch {
        // Abaikan jika belum ada riwayat
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1235]">Riwayat Transaksi & Pembelian</h1>
        <p className="text-xs sm:text-sm text-[#6E5D85] mt-1">
          Catatan pembayaran resmi platform dan daftar kontak barang/jasa yang pernah Anda minati
        </p>
      </div>

      {loading ? (
        <div className="p-8 text-center text-xs text-[#6E5D85]">Memuat riwayat transaksi...</div>
      ) : payments.length > 0 ? (
        <div className="space-y-4">
          {payments.map((item) => {
            const typeLabel =
              item.payment_type === 'boost'
                ? 'Product Boost'
                : item.payment_type === 'upgrade'
                  ? 'Upgrade Paket Seller'
                  : 'Pembayaran Seller';
            return (
              <Card key={item.id} className="p-5 sm:p-6">
                <CardBody className="p-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="purple">{typeLabel}</Badge>
                      <span className="text-xs text-[#6E5D85]">
                        {new Date(item.submitted_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#1F1235]">{item.invoice_number}</h3>
                    <p className="text-xs text-[#6E5D85] mt-0.5">Pembayaran Resmi Platform Jualin</p>
                  </div>

                  <div className="flex items-center sm:flex-col items-end gap-3 w-full sm:w-auto justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-[#EAE2F2]">
                    <span className="text-base font-black text-[#5E369C]">
                      Rp {Number(item.amount).toLocaleString('id-ID')}
                    </span>
                    <Badge
                      variant={
                        item.payment_status === 'approved'
                          ? 'success'
                          : item.payment_status === 'rejected'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {item.payment_status === 'approved'
                        ? 'Selesai'
                        : item.payment_status === 'rejected'
                          ? 'Ditolak'
                          : 'Sedang Ditinjau'}
                    </Badge>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Belum Ada Riwayat"
          description="Anda belum memiliki transaksi pembayaran upgrade paket atau boost."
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
