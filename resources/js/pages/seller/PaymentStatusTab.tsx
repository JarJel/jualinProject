import React, { useEffect, useState } from 'react';
import api from '../../api/client';

interface PaymentStatusTabProps {
  sellerStatus: any;
  quotaInfo?: {
    active_count: number;
    listing_quota: number;
    remaining_quota: number;
    is_full: boolean;
    current_plan?: { id?: number; name: string; slug?: string } | null;
  } | null;
  boostBalance?: number;
  onNavigate: (path: string) => void;
}

export const PaymentStatusTab: React.FC<PaymentStatusTabProps> = ({
  sellerStatus,
  quotaInfo,
  boostBalance = 0,
  onNavigate,
}) => {
  const [plans, setPlans] = useState<any[]>([]);
  const [boostPackages, setBoostPackages] = useState<any[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        setLoadingOptions(true);
        const [resPlans, resBoosts] = await Promise.all([
          api.get<{ plans: any[] }>('/seller/plans').catch(() => ({ plans: [] })),
          api.get<{ packages: any[] }>('/boost-packages').catch(() => ({ packages: [] })),
        ]);
        if (resPlans?.plans) setPlans(resPlans.plans);
        if (resBoosts?.packages) setBoostPackages(resBoosts.packages);
      } finally {
        setLoadingOptions(false);
      }
    };
    fetchOptions();
  }, []);

  const currentPlanName = quotaInfo?.current_plan?.name || 'Starter';

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-[#0B0B0C]/15">
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#5E369C] font-bold block mb-1">
          Seller Hub / Pembayaran &amp; Paket
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0C]">
          Status Pembayaran &amp; Paket
        </h1>
        <p className="text-xs text-[#0B0B0C]/65 mt-1">
          Kelola paket kapasitas listing aktif, saldo boost, dan status verifikasi QRIS Anda
        </p>
      </div>

      {/* Ringkasan Paket Saat Ini */}
      <div className="grid sm:grid-cols-3 gap-5">
        <div className="p-5 bg-white rounded-sm border border-[#0B0B0C]/25">
          <span className="font-mono text-[10px] font-bold uppercase text-[#0B0B0C]/60 block mb-1">
            Paket Digunakan
          </span>
          <span className="font-display text-2xl font-bold text-[#0B0B0C]">{currentPlanName}</span>
          <span className="font-mono text-[11px] text-[#5E369C] font-bold block mt-1">
            Kapasitas Permanen
          </span>
        </div>

        <div className="p-5 bg-white rounded-sm border border-[#0B0B0C]/25">
          <span className="font-mono text-[10px] font-bold uppercase text-[#0B0B0C]/60 block mb-1">
            Kuota Listing Aktif
          </span>
          <span className="font-display text-2xl font-bold text-[#0B0B0C]">
            {quotaInfo ? `${quotaInfo.active_count} / ${quotaInfo.listing_quota}` : '0 / 5'}
          </span>
          <span className="font-mono text-[11px] text-[#0B0B0C]/60 block mt-1">
            {quotaInfo ? `Sisa ${quotaInfo.remaining_quota} slot` : 'Kapasitas Starter (5)'}
          </span>
        </div>

        <div className="p-5 bg-white rounded-sm border border-[#0B0B0C]/25">
          <span className="font-mono text-[10px] font-bold uppercase text-[#0B0B0C]/60 block mb-1">
            Saldo Product Boost
          </span>
          <span className="font-display text-2xl font-bold text-[#5E369C]">{boostBalance}</span>
          <span className="font-mono text-[11px] text-[#0B0B0C]/60 block mt-1">
            Kredit promosi tersedia
          </span>
        </div>
      </div>

      {/* Status Pembayaran Terakhir */}
      {sellerStatus?.latest_payment ? (
        <div className="bg-white p-6 rounded-sm border border-[#0B0B0C]/25 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-[#0B0B0C]/15">
            <div>
              <span className="text-[10px] font-mono font-bold text-[#0B0B0C]/60 uppercase block">Nomor Invoice Terakhir</span>
              <span className="text-sm font-bold font-mono text-[#0B0B0C]">{sellerStatus.latest_payment.invoice_number}</span>
            </div>
            <span className={`font-mono text-[10px] font-bold px-2.5 py-1 rounded-xs uppercase border ${
              sellerStatus.latest_payment.payment_status === 'approved'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : sellerStatus.latest_payment.payment_status === 'rejected'
                ? 'bg-rose-50 text-rose-800 border-rose-300'
                : 'bg-blue-50 text-blue-800 border-blue-300'
            }`}>
              {sellerStatus.latest_payment.payment_status === 'approved' ? 'Tervalidasi' : sellerStatus.latest_payment.payment_status === 'rejected' ? 'Ditolak' : 'Menunggu Validasi'}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-xs pt-1">
            <div>
              <span className="font-mono text-[11px] uppercase text-[#0B0B0C]/60 block mb-0.5">Nominal:</span>
              <span className="font-mono font-bold text-[#0B0B0C]">
                Rp {Number(sellerStatus.latest_payment.amount || 1000).toLocaleString('id-ID')}
              </span>
            </div>
            <div>
              <span className="font-mono text-[11px] uppercase text-[#0B0B0C]/60 block mb-0.5">Nama Pengirim:</span>
              <span className="font-semibold text-[#0B0B0C]">{sellerStatus.latest_payment.sender_name}</span>
            </div>
            <div>
              <span className="font-mono text-[11px] uppercase text-[#0B0B0C]/60 block mb-0.5">Waktu Submit:</span>
              <span className="font-mono text-[#0B0B0C]">
                {new Date(sellerStatus.latest_payment.submitted_at).toLocaleString('id-ID')}
              </span>
            </div>
            <div>
              <span className="font-mono text-[11px] uppercase text-[#0B0B0C]/60 block mb-0.5">Metode:</span>
              <span className="font-mono text-[#0B0B0C]">Static QRIS</span>
            </div>
          </div>
        </div>
      ) : !sellerStatus?.is_seller && sellerStatus?.seller_account?.status !== 'active' ? (
        <div className="bg-white p-8 rounded-sm border border-[#0B0B0C]/25 text-center">
          <p className="font-mono text-xs text-[#0B0B0C]/65 mb-4">Anda belum mengunggah bukti pembayaran QRIS.</p>
          <button
            type="button"
            onClick={() => onNavigate('/seller/payment')}
            className="px-4 py-2 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white font-mono text-xs font-bold uppercase rounded-sm border border-[#0B0B0C] transition-colors cursor-pointer"
          >
            Buka Halaman Pembayaran QRIS &rarr;
          </button>
        </div>
      ) : null}

      {/* Opsi Upgrade Paket Kapasitas */}
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0B0B0C]">Upgrade Kapasitas Listing Permanen</h2>
          <p className="text-xs text-[#0B0B0C]/65">
            Bayar selisih harga dari paket Anda saat ini ({currentPlanName}). Kuota baru aktif setelah di-approve Superadmin.
          </p>
        </div>

        {loadingOptions ? (
          <div className="p-6 bg-white rounded-sm border border-[#0B0B0C]/20 font-mono text-xs text-[#0B0B0C]/60">
            Memuat daftar paket...
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`p-5 rounded-sm border flex flex-col justify-between ${
                  plan.is_owned_or_lower
                    ? 'bg-[#F4F4F0] border-[#0B0B0C]/15 opacity-75'
                    : 'bg-white border-[#0B0B0C]/25 hover:border-[#0B0B0C]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase text-[#0B0B0C]">{plan.name}</span>
                    {plan.is_owned_or_lower && (
                      <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 bg-[#0B0B0C]/10 text-[#0B0B0C] rounded-xs">
                        Dimiliki
                      </span>
                    )}
                  </div>
                  <p className="font-display text-2xl font-bold text-[#0B0B0C]">
                    {plan.is_owned_or_lower
                      ? 'Rp 0'
                      : `Rp ${Number(plan.upgrade_price).toLocaleString('id-ID')}`}
                  </p>
                  <p className="font-mono text-[11px] text-[#5E369C] font-bold">
                    {plan.listing_quota} Listing Aktif
                  </p>
                  {plan.bonus_boost_quantity > 0 && (
                    <p className="font-mono text-[10px] text-[#0B0B0C]/70">
                      + Bonus {plan.bonus_boost_quantity} Boost ({plan.bonus_boost_duration_days} hari)
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={plan.is_owned_or_lower}
                  onClick={() =>
                    onNavigate(
                      `/seller/payment?plan=${plan.slug}&type=upgrade&amount=${Number(plan.upgrade_price)}`
                    )
                  }
                  className="mt-4 w-full py-2 font-mono text-[11px] font-bold uppercase rounded-sm border border-[#0B0B0C] bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {plan.is_owned_or_lower ? 'Sudah Dimiliki' : `Upgrade ke ${plan.name}`}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Opsi Beli Boost Terpisah */}
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0B0B0C]">Beli Paket Product Boost Terpisah</h2>
          <p className="text-xs text-[#0B0B0C]/65">
            Tambahkan saldo boost untuk mempromosikan produk Anda di bagian atas katalog publik.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          {boostPackages.map((pkg) => (
            <div
              key={pkg.id}
              className="p-5 bg-white rounded-sm border border-[#0B0B0C]/25 hover:border-[#0B0B0C] flex flex-col justify-between space-y-4"
            >
              <div>
                <span className="font-mono text-xs font-bold uppercase text-[#5E369C] block">
                  {pkg.name}
                </span>
                <p className="font-display text-2xl font-bold text-[#0B0B0C] mt-1">
                  Rp {Number(pkg.price).toLocaleString('id-ID')}
                </p>
                <p className="font-mono text-[11px] text-[#0B0B0C]/65 mt-1">
                  {pkg.quantity} Listing &bull; {pkg.duration_days} Hari
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(`/seller/payment?boost=${pkg.slug}&type=boost`)}
                className="w-full py-2 font-mono text-[11px] font-bold uppercase rounded-sm border border-[#0B0B0C] bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white transition-colors cursor-pointer"
              >
                Beli {pkg.name}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
