import React, { useState, useEffect, useRef } from 'react';
import { Button, Input, Badge } from '../components/ui';
import api from '../api/client';

interface SellerPaymentProps {
  onNavigate: (path: string) => void;
}

interface PaymentStatusResponse {
  seller_account: {
    id: number;
    status: 'pending' | 'active' | 'suspended';
    activated_at: string | null;
  };
  is_seller: boolean;
  is_student_verified: boolean;
  verification_method: string;
  needs_ktm: boolean;
  latest_payment: {
    id: number;
    invoice_number: string;
    amount: string;
    payment_status: 'pending' | 'approved' | 'rejected';
    sender_name: string;
    submitted_at: string;
    rejection_reason?: string;
  } | null;
}

const PLAN_CATALOG: Record<string, { name: string; price: number; priceLabel: string; quota: string; bonus: string }> = {
  starter: {
    name: 'Starter',
    price: 1000,
    priceLabel: 'Rp 1.000',
    quota: '10 Listing Aktif',
    bonus: 'Tanpa bonus boost',
  },
  growth: {
    name: 'Growth',
    price: 5000,
    priceLabel: 'Rp 5.000',
    quota: '15 Listing Aktif',
    bonus: 'Bonus 1 Boost (7 Hari)',
  },
  business: {
    name: 'Business',
    price: 10000,
    priceLabel: 'Rp 10.000',
    quota: '30 Listing Aktif',
    bonus: 'Bonus 3 Boost (7 Hari)',
  },
  pro: {
    name: 'Pro',
    price: 20000,
    priceLabel: 'Rp 20.000',
    quota: '60 Listing Aktif',
    bonus: 'Bonus 5 Boost (7 Hari)',
  },
};

const BOOST_CATALOG: Record<string, { name: string; price: number; priceLabel: string; quota: string; bonus: string }> = {
  'boost-basic': {
    name: 'Boost Basic',
    price: 2000,
    priceLabel: 'Rp 2.000',
    quota: '1 Listing',
    bonus: 'Durasi 3 Hari',
  },
  'boost-plus': {
    name: 'Boost Plus',
    price: 5000,
    priceLabel: 'Rp 5.000',
    quota: '1 Listing',
    bonus: 'Durasi 7 Hari',
  },
  'boost-bundle': {
    name: 'Boost Bundle',
    price: 10000,
    priceLabel: 'Rp 10.000',
    quota: '3 Listing',
    bonus: 'Durasi 7 Hari',
  },
};

export const SellerPayment: React.FC<SellerPaymentProps> = ({ onNavigate }) => {
  const searchParams = new URLSearchParams(window.location.search);
  const paymentTypeParam = (searchParams.get('type') || 'activation').toLowerCase();
  const planSlug = (searchParams.get('plan') || 'starter').toLowerCase();
  const boostSlug = (searchParams.get('boost') || 'boost-basic').toLowerCase();
  const amountParam = Number(searchParams.get('amount') || 0);
  const isUpgradeOrBoost = paymentTypeParam === 'upgrade' || paymentTypeParam === 'boost';
  const [dynamicPlanMap, setDynamicPlanMap] = useState<
    Record<string, { name: string; price: number; priceLabel: string; quota: string; bonus: string }>
  >(PLAN_CATALOG);

  const basePlan =
    paymentTypeParam === 'boost'
      ? BOOST_CATALOG[boostSlug] || BOOST_CATALOG['boost-basic']
      : dynamicPlanMap[planSlug] || PLAN_CATALOG[planSlug] || PLAN_CATALOG.starter;
  const selectedPlan =
    paymentTypeParam === 'upgrade' && amountParam > 0
      ? {
          ...basePlan,
          price: amountParam,
          priceLabel: `Rp ${amountParam.toLocaleString('id-ID')}`,
        }
      : basePlan;
  const [data, setData] = useState<PaymentStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [senderName, setSenderName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const res = await api.get<PaymentStatusResponse>('/seller/activation/status');
      setData(res);
    } catch (err: any) {
      if (err?.status === 401) {
        onNavigate('/login');
      } else {
        setErrorMsg('Gagal memuat status aktivasi seller.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    api
      .get<{ plans: any[] }>('/seller-plans')
      .then((res) => {
        if (res?.plans?.length) {
          const mapped: Record<string, { name: string; price: number; priceLabel: string; quota: string; bonus: string }> = {};
          res.plans.forEach((p) => {
            mapped[p.slug] = {
              name: p.name,
              price: Number(p.price),
              priceLabel: `Rp ${Number(p.price).toLocaleString('id-ID')}`,
              quota: `${p.listing_quota} Listing Aktif`,
              bonus:
                p.bonus_boost_quantity > 0
                  ? `Bonus ${p.bonus_boost_quantity} Boost (${p.bonus_boost_duration_days} Hari)`
                  : 'Tanpa bonus boost',
            };
          });
          setDynamicPlanMap((prev) => ({ ...prev, ...mapped }));
        }
      })
      .catch(() => {});
  }, []);

  // Cleanup object URL preview
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Helper: konversi gambar otomatis di sisi browser ke WebP agar ringan dan seragam
  const compressImage = async (fileToCompress: File): Promise<File> => {
    if (fileToCompress.type === 'image/webp' && fileToCompress.size <= 1.2 * 1024 * 1024) {
      return fileToCompress;
    }

    return new Promise((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(fileToCompress);

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Skala maksimal lebar/tinggi 1600px untuk mempertahankan keterbacaan teks bukti transfer
        const maxDimension = 1600;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], fileToCompress.name.replace(/\.[^/.]+$/, "") + ".webp", {
                  type: 'image/webp',
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              } else {
                resolve(fileToCompress);
              }
            },
            'image/webp',
            0.85
          );
        } else {
          resolve(fileToCompress);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(fileToCompress);
      };

      img.src = objectUrl;
    });
  };

  const handleFileSelect = (selectedFile: File | null) => {
    if (!selectedFile) return;

    if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'image/heic'].includes(selectedFile.type)) {
      setErrorMsg('Format file harus berupa gambar (JPG, PNG, atau WEBP).');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setErrorMsg('Ukuran file maksimal adalah 10 MB.');
      return;
    }

    setErrorMsg(null);
    setFile(selectedFile);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const removeFile = () => {
    setFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!file) {
      setErrorMsg('Silakan pilih foto/screenshot bukti transfer QRIS terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    setUploadProgress(15);

    // Animasi progress bar halus
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 15;
      });
    }, 150);

    try {
      // Kompres otomatis file jika ukurannya melebihi batasan server
      const readyFile = await compressImage(file);

      const formData = new FormData();
      formData.append('sender_name', senderName);
      formData.append('payment_proof', readyFile);
      formData.append('payment_type', paymentTypeParam);
      formData.append('plan_slug', planSlug);
      formData.append('boost_slug', boostSlug);
      formData.append('amount', String(selectedPlan.price));

      const res = await api.post<{ message: string }>('/seller/activation/submit-payment', formData);
      clearInterval(progressInterval);
      setUploadProgress(100);

      setTimeout(() => {
        setSuccessMsg(res.message);
        removeFile();
        setSenderName('');
        setUploadProgress(0);
        onNavigate('/seller/dashboard?tab=settings');
      }, 600);
    } catch (err: any) {
      clearInterval(progressInterval);
      setUploadProgress(0);
      let msg = 'Gagal mengunggah bukti pembayaran.';
      if (err?.data?.errors) {
        const errorList = Object.values(err.data.errors).flat() as string[];
        msg = errorList.join(' ');
      } else if (err?.data?.message) {
        msg = err.data.message;
      }
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F4F0] flex flex-col items-center justify-center p-8">
        <div className="w-10 h-10 border-4 border-[#0B0B0C] border-t-transparent rounded-sm animate-spin mb-4"></div>
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0B0B0C]/70">
          Memuat data pembayaran aktivasi...
        </p>
      </div>
    );
  }

  // JIKA SUDAH MENJADI SELLER AKTIF (hanya block jika bukan sedang upgrade/beli boost)
  if (data?.is_seller && !isUpgradeOrBoost) {
    return (
      <div className="min-h-screen bg-[#F4F4F0] text-[#0B0B0C] py-16 px-4 sm:px-6 font-sans">
        <div className="max-w-xl mx-auto">
          <div className="bg-white p-8 sm:p-10 rounded-sm border border-[#0B0B0C] shadow-[6px_6px_0px_0px_#0B0B0C] text-center space-y-6">
            <div className="w-14 h-14 bg-[#0B0B0C] text-[#E1BEEF] rounded-sm flex items-center justify-center mx-auto font-display text-2xl font-bold">
              ✓
            </div>
            <div>
              <span className="inline-block font-mono text-[10px] font-bold uppercase px-2.5 py-1 rounded-xs bg-emerald-50 text-emerald-800 border border-emerald-300">
                Seller Terverifikasi
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B0B0C] mt-3 tracking-tight">
                Selamat! Akun Anda Telah Aktif Sebagai Seller
              </h2>
              <p className="text-xs sm:text-sm text-[#0B0B0C]/70 mt-2 leading-relaxed">
                Role Anda telah di-upgrade. Anda sekarang dapat mulai memasang iklan barang atau menawarkan jasa ke ribuan mahasiswa lainnya.
              </p>
            </div>

            <div className="p-4 bg-[#F4F4F0] border border-[#0B0B0C]/20 rounded-sm text-left font-mono text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#0B0B0C]/60">Status Akun:</span>
                <span className="font-bold text-emerald-700">AKTIF</span>
              </div>
              {data.seller_account.activated_at && (
                <div className="flex justify-between">
                  <span className="text-[#0B0B0C]/60">Tanggal Aktivasi:</span>
                  <span className="font-bold text-[#0B0B0C]">
                    {new Date(data.seller_account.activated_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/seller/dashboard')}
              className="w-full py-3.5 bg-[#0B0B0C] text-[#E1BEEF] hover:bg-[#5E369C] hover:text-white font-mono text-xs sm:text-sm font-bold uppercase rounded-sm border border-[#0B0B0C] transition-colors cursor-pointer"
            >
              Buka Dashboard Seller &rarr;
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#0B0B0C] py-10 sm:py-14 px-4 sm:px-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 pb-6 border-b border-[#0B0B0C]/15">
          <button
            type="button"
            onClick={() => onNavigate(isUpgradeOrBoost ? '/seller/dashboard' : '/activation')}
            className="font-mono text-xs font-bold uppercase text-[#5E369C] hover:text-[#0B0B0C] flex items-center gap-1.5 transition-colors mb-3 cursor-pointer"
          >
            &larr; {isUpgradeOrBoost ? 'Kembali ke Dashboard Seller' : 'Kembali ke Informasi Seller'}
          </button>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#5E369C] font-bold block mb-1">
                Aktivasi &amp; Paket Kapasitas
              </span>
              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0B0B0C]">
                Pembayaran Paket {selectedPlan.name}
              </h1>
              <p className="text-xs sm:text-sm text-[#0B0B0C]/70 mt-1.5">
                Scan QRIS statis di bawah ini sesuai nominal paket yang Anda pilih, lalu unggah bukti transfer untuk verifikasi admin.
              </p>
            </div>
            <div className="bg-white px-4 py-2.5 rounded-sm border border-[#0B0B0C]/25 shrink-0">
              <span className="font-mono text-[10px] uppercase text-[#0B0B0C]/60 block">Paket Dipilih</span>
              <span className="font-display font-bold text-sm text-[#0B0B0C]">
                {selectedPlan.name} &bull; <span className="text-[#5E369C]">{selectedPlan.priceLabel}</span>
              </span>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 bg-rose-50 border border-rose-300 rounded-sm font-mono text-xs font-semibold text-rose-800 mb-6">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-sm font-mono text-xs font-semibold text-emerald-800 mb-6">
            {successMsg}
          </div>
        )}

        {/* JIKA PEMBAYARAN SEDANG DITINJAU */}
        {data?.latest_payment && data.latest_payment.payment_status === 'pending' && (
          <div className="p-5 bg-blue-50 border border-blue-300 rounded-sm text-xs text-blue-950 mb-8 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
              <span className="font-display font-bold text-sm">Pembayaran Anda Sedang Ditinjau Admin</span>
            </div>
            <p className="text-blue-800 leading-relaxed font-mono text-[11px]">
              Invoice: <strong>{data.latest_payment.invoice_number}</strong> | Pengirim: <strong>{data.latest_payment.sender_name}</strong>
              <br />
              Tim Jualin sedang mencocokkan mutasi transfer Anda. Begitu disetujui, akun Anda otomatis aktif.
            </p>
          </div>
        )}

        {/* JIKA PEMBAYARAN SEBELUMNYA DITOLAK */}
        {data?.latest_payment && data.latest_payment.payment_status === 'rejected' && (
          <div className="p-5 bg-rose-50 border border-rose-300 rounded-sm text-xs text-rose-900 mb-8 space-y-1.5">
            <p className="font-display font-bold text-sm">Pembayaran Sebelumnya Ditolak:</p>
            <p>{data.latest_payment.rejection_reason || 'Bukti transfer tidak terbaca atau nominal tidak sesuai.'}</p>
            <p className="font-mono text-[11px] font-bold pt-1">Silakan lakukan transfer ulang dan unggah bukti yang jelas.</p>
          </div>
        )}

        <div className="grid md:grid-cols-12 gap-8 items-start">
          {/* KOLOM KIRI: QRIS RESMI JUALIN */}
          <div className="md:col-span-5 bg-white p-6 sm:p-7 rounded-sm border border-[#0B0B0C]/25 text-center space-y-4">
            <div className="inline-block bg-[#0B0B0C] text-[#E1BEEF] font-mono text-xs px-3.5 py-1.5 rounded-sm font-bold uppercase">
              Total: {selectedPlan.priceLabel}
            </div>

            <div className="p-3 bg-[#F4F4F0] border border-[#0B0B0C]/15 rounded-sm text-left font-mono text-[11px] space-y-1">
              <div className="flex justify-between">
                <span className="text-[#0B0B0C]/60">Paket:</span>
                <strong className="text-[#0B0B0C]">{selectedPlan.name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#0B0B0C]/60">Kuota:</span>
                <strong className="text-[#5E369C]">{selectedPlan.quota}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#0B0B0C]/60">Bonus:</span>
                <strong className="text-[#0B0B0C]">{selectedPlan.bonus}</strong>
              </div>
            </div>

            <div className="p-3 bg-[#F4F4F0] border border-[#0B0B0C]/20 rounded-sm max-w-[260px] mx-auto">
              <div className="w-full bg-white rounded-xs overflow-hidden border border-[#0B0B0C]/20 mx-auto">
                <img
                  src="/images/qris-jualin.jpeg"
                  alt="QRIS Resmi Jualin"
                  className="w-full h-auto object-contain"
                />
              </div>
              <p className="text-[10px] text-[#0B0B0C]/60 mt-2 font-mono">
                Scan QRIS &bull; Nominal: {selectedPlan.priceLabel}
              </p>
            </div>

            <p className="text-[11px] text-[#0B0B0C]/65 leading-relaxed">
              Dukung semua aplikasi pembayaran QRIS: <strong>BCA, Mandiri, BRI, BNI, GoPay, OVO, ShopeePay, DANA</strong>, dll.
            </p>
          </div>

        {/* KOLOM KANAN: FORM KONFIRMASI TRANSFER */}
        <div className="md:col-span-7 bg-white p-6 sm:p-8 rounded-sm border border-[#0B0B0C]/25">
          <h2 className="font-display text-lg font-bold text-[#0B0B0C] mb-1.5">
            Konfirmasi Bukti Transfer
          </h2>
          <p className="text-xs text-[#0B0B0C]/65 mb-6">
            Lengkapi data di bawah ini setelah Anda berhasil melakukan transfer <strong className="text-[#0B0B0C]">{selectedPlan.priceLabel}</strong> melalui QRIS.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Nama Pengirim (Sesuai Rekening / E-Wallet)"
              type="text"
              placeholder="Contoh: Ahmad Fauzi (GoPay / BCA)"
              required
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
            />

            {/* DROPZONE UPLOAD */}
            <div>
              <label className="block font-mono text-xs font-bold uppercase text-[#0B0B0C] mb-2">
                Upload Screenshot Bukti Transfer
              </label>

              {!file ? (
                /* Empty Dropzone State */
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-sm p-8 text-center cursor-pointer transition-all duration-200 group ${
                    isDragging
                      ? 'border-[#0B0B0C] bg-[#F4F4F0]'
                      : 'border-[#0B0B0C]/25 hover:border-[#0B0B0C] bg-[#F4F4F0]/60 hover:bg-[#F4F4F0]'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png, image/jpeg, image/jpg, image/webp"
                    className="hidden"
                    onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
                  />

                  {/* Clean Upload Icon */}
                  <div className="w-12 h-12 rounded-sm bg-[#0B0B0C] text-[#E1BEEF] group-hover:bg-[#5E369C] group-hover:text-white transition-colors flex items-center justify-center mx-auto mb-3.5">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>

                  <p className="font-display text-xs font-bold text-[#0B0B0C] mb-1">
                    Klik untuk memilih file <span className="text-[#0B0B0C]/60 font-normal">atau tarik ke sini</span>
                  </p>
                  <p className="font-mono text-[10px] text-[#0B0B0C]/55">
                    Mendukung JPG, JPEG, PNG, atau WEBP (Maksimal 10 MB)
                  </p>
                </div>
              ) : (
                /* Selected File Card with Thumbnail Preview */
                <div className="p-4 rounded-sm border border-[#0B0B0C]/25 bg-[#F4F4F0] flex items-center justify-between gap-4 transition-all">
                  <div className="flex items-center gap-3.5 min-w-0">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Preview Bukti Transfer"
                        className="w-14 h-14 rounded-xs object-cover border border-[#0B0B0C]/20 shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xs bg-[#0B0B0C] text-[#E1BEEF] flex items-center justify-center font-mono font-bold text-xs shrink-0">
                        IMG
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-display text-xs font-bold text-[#0B0B0C] truncate">
                        {file.name}
                      </p>
                      <p className="font-mono text-[10px] text-[#0B0B0C]/60">
                        {(file.size / 1024 / 1024).toFixed(2)} MB &bull; Siap diunggah
                      </p>
                    </div>
                  </div>

                  {!submitting && (
                    <button
                      type="button"
                      onClick={removeFile}
                      className="p-2 text-[#0B0B0C]/60 hover:text-rose-600 hover:bg-white rounded-sm transition-colors shrink-0 cursor-pointer"
                      title="Ganti Foto"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
              )}

              {/* Upload Progress Animation */}
              {submitting && (
                <div className="mt-3 space-y-1.5">
                  <div className="flex justify-between font-mono text-[11px] font-bold text-[#5E369C]">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#5E369C] animate-ping"></span>
                      Mengunggah bukti transfer...
                    </span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-xs bg-[#F4F4F0] border border-[#0B0B0C]/15 overflow-hidden">
                    <div
                      className="h-full bg-[#0B0B0C] transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-[#F4F4F0] border border-[#0B0B0C]/20 rounded-sm text-[11px] text-[#0B0B0C]/70 space-y-1">
              <p className="font-mono font-bold uppercase text-[#0B0B0C] text-[10px]">Catatan Syarat Mahasiswa:</p>
              <p>&bull; Jika Anda mendaftar dengan email kampus (.ac.id), status mahasiswa otomatis terverifikasi.</p>
              <p>&bull; Jika menggunakan email umum, Anda dapat mengunggah foto KTM di menu verifikasi agar badge kampus aktif.</p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 font-mono text-xs sm:text-sm font-bold uppercase bg-[#0B0B0C] hover:bg-[#5E369C] text-[#E1BEEF] hover:text-white rounded-sm border border-[#0B0B0C] transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Mengirim Pembayaran...' : `Kirim Bukti Pembayaran (${selectedPlan.priceLabel}) →`}
            </button>
          </form>
        </div>
      </div>
      </div>
    </div>
  );
};

export default SellerPayment;
