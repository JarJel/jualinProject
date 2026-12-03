import React from 'react';
import { Button } from '../../components/ui';
import { BarChart01, Package, Building01, RefreshCw01, Coins01 } from '@untitledui/icons';

export interface AnalyticsData {
  metrics: {
    total_users: number;
    total_students: number;
    total_sellers: number;
    total_suspended_users: number;
    total_revenue: number;
    total_approved_payments: number;
    total_pending_payments: number;
    total_products: number;
    active_products: number;
    suspended_products: number;
    sold_products: number;
    physical_products_count: number;
    services_count: number;
    today_visitors?: number;
    today_hits?: number;
    monthly_visitors?: number;
    total_visitors?: number;
  };
  university_distribution: Array<{
    id: number;
    name: string;
    slug: string;
    city?: string;
    students_count: number;
  }>;
  recent_user_growth: Array<{
    date: string;
    label: string;
    count: number;
  }>;
}

interface AnalyticsTabProps {
  analytics: AnalyticsData | null;
  loading: boolean;
  onRefresh: () => void;
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ analytics, loading, onRefresh }) => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#0B0B0C]/15">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#5E369C] font-bold block mb-1">
            Superadmin / Overview
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0C]">
            Platform Audit &amp; Analytics
          </h1>
          <p className="text-xs text-[#0B0B0C]/65 mt-1">
            Laporan metrik pertumbuhan pengguna, omset aktivasi, dan volume listing
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="px-4 py-2 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white font-mono text-xs font-bold uppercase rounded-sm border border-[#0B0B0C] transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw01 className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Segarkan Data</span>
        </button>
      </div>

      {loading || !analytics ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="p-6 bg-white rounded-sm border border-[#0B0B0C]/20 animate-pulse space-y-3">
              <div className="h-3 bg-[#F4F4F0] rounded-xs w-1/2"></div>
              <div className="h-8 bg-[#F4F4F0] rounded-xs w-3/4"></div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Grid Kartu Metrik Utama */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-5">
            <div className="p-6 bg-white rounded-sm border border-[#0B0B0C]/25 shadow-[4px_4px_0px_0px_#5E369C]">
              <span className="font-mono text-[11px] font-bold uppercase text-[#0B0B0C]/60 block mb-2">Pengunjung Hari Ini</span>
              <span className="font-display text-3xl font-bold text-[#5E369C]">
                {analytics.metrics.today_visitors ?? 0}
              </span>
              <span className="font-mono text-[11px] text-[#0B0B0C]/60 block mt-2">
                {analytics.metrics.monthly_visitors ?? 0} bulan ini • {analytics.metrics.total_visitors ?? 0} total
              </span>
            </div>
            <div className="p-6 bg-white rounded-sm border border-[#0B0B0C]/25 shadow-[4px_4px_0px_0px_#0B0B0C]">
              <span className="font-mono text-[11px] font-bold uppercase text-[#0B0B0C]/60 block mb-2">Total Mahasiswa</span>
              <span className="font-display text-3xl font-bold text-[#0B0B0C]">{analytics.metrics.total_users}</span>
              <span className="font-mono text-[11px] text-[#0B0B0C]/60 block mt-2">
                {analytics.metrics.total_sellers} Penjual Aktif
              </span>
            </div>

            <div className="p-6 bg-white rounded-sm border border-[#0B0B0C]/25 shadow-[4px_4px_0px_0px_#5E369C]">
              <span className="font-mono text-[11px] font-bold uppercase text-[#0B0B0C]/60 block mb-2">Omset Aktivasi QRIS</span>
              <span className="font-display text-3xl font-bold text-[#5E369C]">
                Rp {Number(analytics.metrics.total_revenue).toLocaleString('id-ID')}
              </span>
              <span className="font-mono text-[11px] text-[#0B0B0C]/60 block mt-2">
                {analytics.metrics.total_approved_payments} transaksi diverifikasi
              </span>
            </div>

            <div className="p-6 bg-white rounded-sm border border-[#0B0B0C]/25 shadow-[4px_4px_0px_0px_#0B0B0C]">
              <span className="font-mono text-[11px] font-bold uppercase text-[#0B0B0C]/60 block mb-2">Total Iklan Tayang</span>
              <span className="font-display text-3xl font-bold text-emerald-600">
                {analytics.metrics.active_products}
              </span>
              <span className="font-mono text-[11px] text-[#0B0B0C]/60 block mt-2">
                {analytics.metrics.physical_products_count} Barang • {analytics.metrics.services_count} Jasa
              </span>
            </div>

            <div className="p-6 bg-white rounded-sm border border-[#0B0B0C]/25 shadow-[4px_4px_0px_0px_#0B0B0C]">
              <span className="font-mono text-[11px] font-bold uppercase text-[#0B0B0C]/60 block mb-2">Akun Dibekukan</span>
              <span className="font-display text-3xl font-bold text-rose-600">
                {analytics.metrics.total_suspended_users}
              </span>
              <span className="font-mono text-[11px] text-[#0B0B0C]/60 block mt-2">
                {analytics.metrics.suspended_products} Iklan di-takedown
              </span>
            </div>
          </div>

          {/* Grafik Pertumbuhan Pengguna Harian & Volume Listing Platform */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Visual Bar Chart: Pertumbuhan Pengguna 7 Hari Terakhir */}
            <div className="lg:col-span-2 bg-white p-6 rounded-sm border border-[#0B0B0C]/25 shadow-[4px_4px_0px_0px_#0B0B0C] space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0B0B0C] flex items-center gap-2">
                    <BarChart01 className="w-4 h-4 text-[#5E369C]" /> Tren Pertumbuhan Pengguna Harian
                  </h3>
                  <p className="text-xs text-[#0B0B0C]/65 mt-0.5">Jumlah mahasiswa baru yang mendaftar 7 hari terakhir</p>
                </div>
                <span className="font-mono text-[10px] font-bold uppercase text-[#E1BEEF] bg-[#0B0B0C] px-2.5 py-1 rounded-sm">
                  7 Hari Terakhir
                </span>
              </div>

              <div className="h-48 pt-6 flex items-end justify-between gap-3 px-2 border-b border-[#0B0B0C]/15">
                {analytics.recent_user_growth.map((day, idx) => {
                  const maxCount = Math.max(...analytics.recent_user_growth.map((d) => d.count), 5);
                  const heightPct = Math.max(Math.round((day.count / maxCount) * 100), 12);
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                      <span className="font-mono text-[10px] font-bold text-[#5E369C] opacity-0 group-hover:opacity-100 transition-opacity">
                        {day.count}
                      </span>
                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full max-w-[42px] bg-[#0B0B0C] hover:bg-[#5E369C] rounded-t-xs transition-all relative cursor-pointer"
                      />
                      <span className="font-mono text-[10px] font-semibold text-[#0B0B0C]/60 mt-2 whitespace-nowrap">
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between font-mono text-[11px] text-[#0B0B0C]/65 pt-1">
                <span>Rata-rata aktivasi harian stabil</span>
                <span className="font-bold text-[#0B0B0C]">
                  Total Mahasiswa: {analytics.metrics.total_users}
                </span>
              </div>
            </div>

            {/* Breakdown Komposisi Volume Listing & Transaksi Aktivasi */}
            <div className="bg-white p-6 rounded-sm border border-[#0B0B0C]/25 shadow-[4px_4px_0px_0px_#0B0B0C] space-y-5 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-[#0B0B0C] flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#5E369C]" /> Komposisi Listing Platform
                </h3>
                <p className="text-xs text-[#0B0B0C]/65 mt-0.5">Distribusi jenis listing dan rasio status produk</p>
              </div>

              <div className="space-y-4">
                {/* Progress Bar Barang vs Jasa */}
                <div>
                  <div className="flex justify-between font-mono text-xs font-bold mb-1.5">
                    <span className="text-[#0B0B0C]">Barang ({analytics.metrics.physical_products_count})</span>
                    <span className="text-[#5E369C]">Jasa ({analytics.metrics.services_count})</span>
                  </div>
                  <div className="w-full h-3.5 bg-[#F4F4F0] rounded-xs overflow-hidden flex border border-[#0B0B0C]/25">
                    <div
                      style={{
                        width: `${
                          analytics.metrics.total_products > 0
                            ? (analytics.metrics.physical_products_count / analytics.metrics.total_products) * 100
                            : 50
                        }%`,
                      }}
                      className="bg-[#0B0B0C] h-full"
                      title="Barang Fisik"
                    />
                    <div
                      style={{
                        width: `${
                          analytics.metrics.total_products > 0
                            ? (analytics.metrics.services_count / analytics.metrics.total_products) * 100
                            : 50
                        }%`,
                      }}
                      className="bg-[#5E369C] h-full"
                      title="Jasa Mahasiswa"
                    />
                  </div>
                </div>

                {/* Statistik Status Ringkas */}
                <div className="space-y-2 pt-2 border-t border-[#0B0B0C]/15 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#0B0B0C]/70 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-xs bg-emerald-500" /> Tayang Aktif
                    </span>
                    <strong className="text-emerald-700 font-bold">{analytics.metrics.active_products}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#0B0B0C]/70 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-xs bg-slate-500" /> Terjual (Sold)
                    </span>
                    <strong className="text-[#0B0B0C] font-bold">{analytics.metrics.sold_products}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#0B0B0C]/70 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-xs bg-rose-500" /> Takedown
                    </span>
                    <strong className="text-rose-700 font-bold">{analytics.metrics.suspended_products}</strong>
                  </div>
                </div>
              </div>

              {/* Transaksi Aktivasi Seller */}
              <div className="p-3.5 bg-[#F4F4F0] rounded-sm border border-[#0B0B0C]/20 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Coins01 className="w-4 h-4 text-[#5E369C]" />
                  <div>
                    <p className="font-display text-xs font-bold text-[#0B0B0C]">Transaksi Paket &amp; Boost</p>
                    <p className="font-mono text-[10px] text-[#0B0B0C]/60">Upgrade &amp; Promosi QRIS</p>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-[#5E369C]">
                  {analytics.metrics.total_approved_payments} Sukses
                </span>
              </div>
            </div>
          </div>

          {/* Distribusi Pengguna Per Kampus */}
          <div className="bg-white p-6 rounded-sm border border-[#0B0B0C]/25 shadow-[4px_4px_0px_0px_#0B0B0C] space-y-4">
            <h3 className="font-display text-base font-bold text-[#0B0B0C] flex items-center gap-2">
              <Building01 className="w-4 h-4 text-[#5E369C]" /> Sebaran Mahasiswa Per Kampus
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {analytics.university_distribution.map((uni) => (
                <div key={uni.id} className="p-4 rounded-sm bg-[#F4F4F0] border border-[#0B0B0C]/20 hover:border-[#0B0B0C] transition-colors">
                  <p className="font-display text-xs font-bold text-[#0B0B0C] truncate">{uni.name}</p>
                  <p className="font-mono text-[10px] text-[#0B0B0C]/60 uppercase mt-0.5">{uni.city || 'Indonesia'}</p>
                  <p className="font-mono text-sm font-bold text-[#5E369C] mt-2">
                    {uni.students_count} <span className="text-[10px] font-normal text-[#0B0B0C]/60">Mahasiswa</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
