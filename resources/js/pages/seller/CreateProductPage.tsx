import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { Category } from '../../types';
import { compressImageToWebp } from '../../utils/imageCompression';

interface CreateProductPageProps {
  onNavigate: (path: string) => void;
}

export const CreateProductPage: React.FC<CreateProductPageProps> = ({ onNavigate }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [listingType, setListingType] = useState<'product' | 'service'>('product');
  const [categoryId, setCategoryId] = useState<string>('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState<'new' | 'used'>('used');
  const [stock, setStock] = useState('1');
  const [pricingType, setPricingType] = useState<'fixed' | 'starting_from' | 'negotiable'>('fixed');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [primaryImageIndex, setPrimaryImageIndex] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isProfileIncomplete, setIsProfileIncomplete] = useState(false);

  useEffect(() => {
    api
      .get<{ user?: { profile?: { whatsapp_number?: string; city?: string } } }>('/auth/me')
      .then((res) => {
        const prof = res?.user?.profile;
        if (!prof?.whatsapp_number?.trim() || !prof?.city?.trim()) {
          setIsProfileIncomplete(true);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  useEffect(() => {
    api
      .get<{ categories?: Category[] } | Category[]>('/categories')
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.categories || [];
        setCategories(list);
        if (list.length > 0) {
          setCategoryId(String(list[0].id));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!categoryId) {
      setErrorMsg('Pilih kategori produk terlebih dahulu.');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('listing_type', listingType);
      formData.append('category_id', categoryId);
      formData.append('name', name);
      formData.append('price', price);
      if (listingType === 'product') {
        formData.append('condition', condition);
        formData.append('stock', stock || '1');
      } else {
        formData.append('pricing_type', pricingType);
      }
      formData.append('description', description);
      if (location.trim()) {
        formData.append('location', location.trim());
      }
      if (images.length > 0) {
        const compressedFiles = await Promise.all(images.map((file) => compressImageToWebp(file)));
        compressedFiles.forEach((file) => {
          formData.append('images[]', file);
        });
      }
      formData.append('primary_image_index', String(primaryImageIndex));

      await api.post('/seller/products', formData);
      onNavigate('/seller/dashboard?tab=products');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Gagal memasang iklan. Periksa kembali data Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#0B0B0C] py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 pb-5 border-b border-[#0B0B0C]/15">
          <button
            type="button"
            onClick={() => onNavigate('/seller/dashboard?tab=products')}
            className="font-mono text-xs font-bold uppercase text-[#5E369C] hover:text-[#0B0B0C] flex items-center gap-1.5 transition-colors mb-3 cursor-pointer"
          >
            &larr; Kembali ke Dashboard Seller
          </button>
          <h1 className="font-display text-3xl font-bold text-[#0B0B0C]">Pasang Iklan Produk / Jasa</h1>
          <p className="text-sm text-[#0B0B0C]/65 mt-1">
            Isi detail barang atau jasa yang ingin Anda tawarkan ke sesama mahasiswa.
          </p>
        </div>

        {isProfileIncomplete && (
          <div className="mb-6 p-4 bg-[#FFFBEB] border border-[#F59E0B] rounded-sm text-xs text-[#92400E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>
              <strong>Profil belum lengkap:</strong> Anda wajib mengisi <strong>Nomor WhatsApp</strong> dan{' '}
              <strong>Lokasi Kampus/Kota</strong> di Pengaturan Profil Seller sebelum dapat mengunggah produk.
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/seller/dashboard?tab=settings')}
              className="px-4 py-2 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-[11px] font-bold uppercase rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              Lengkapi Profil &rarr;
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 p-4 bg-[#FFF1F2] border border-[#E11D48]/40 rounded-sm text-xs font-medium text-[#9F1239]">
            {errorMsg}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 sm:p-8 rounded-sm border border-[#0B0B0C] shadow-[6px_6px_0px_0px_#5E369C] space-y-6"
        >
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-2 font-semibold">
              Tipe Penawaran
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setListingType('product')}
                className={`py-3 px-4 font-mono text-xs font-bold uppercase rounded-sm border transition-colors cursor-pointer ${
                  listingType === 'product'
                    ? 'bg-[#5E369C] text-white border-[#5E369C]'
                    : 'bg-[#F4F4F0] text-[#0B0B0C] border-[#0B0B0C]/25 hover:border-[#0B0B0C]'
                }`}
              >
                Barang Fisik
              </button>
              <button
                type="button"
                onClick={() => setListingType('service')}
                className={`py-3 px-4 font-mono text-xs font-bold uppercase rounded-sm border transition-colors cursor-pointer ${
                  listingType === 'service'
                    ? 'bg-[#5E369C] text-white border-[#5E369C]'
                    : 'bg-[#F4F4F0] text-[#0B0B0C] border-[#0B0B0C]/25 hover:border-[#0B0B0C]'
                }`}
              >
                Jasa / Freelance
              </button>
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
              Kategori *
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
            >
              <option value="" disabled>
                Pilih kategori...
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
              Nama Produk / Jasa *
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Stand Laptop Besi"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                Harga / Tarif (Rp) *
              </label>
              <input
                type="number"
                required
                min={0}
                placeholder="30000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm font-mono focus:outline-none focus:border-[#0B0B0C]"
              />
            </div>

            {listingType === 'product' ? (
              <>
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                    Kondisi Barang
                  </label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as 'new' | 'used')}
                    className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
                  >
                    <option value="used">Bekas (Second Hand)</option>
                    <option value="new">Baru (New)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                    Stok Barang *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm font-mono focus:outline-none focus:border-[#0B0B0C]"
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                  Skema Tarif Jasa *
                </label>
                <select
                  value={pricingType}
                  onChange={(e) => setPricingType(e.target.value as 'fixed' | 'starting_from' | 'negotiable')}
                  className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
                >
                  <option value="fixed">Harga Tetap (Fixed)</option>
                  <option value="starting_from">Mulai Dari (Starting From)</option>
                  <option value="negotiable">Bisa Nego (Negotiable)</option>
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
              Deskripsi Lengkap *
            </label>
            <textarea
              required
              rows={4}
              placeholder="Jelaskan kondisi, spesifikasi, atau detail layanan Anda..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
              Titik COD Kampus (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: Perpustakaan Pusat / Kantin Fakultas"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
              Foto Produk (Opsional, maksimal 5)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/jpg,image/webp"
              multiple
              onChange={(e) => {
                const selected = Array.from(e.target.files || []);
                if (selected.length === 0) return;
                const combined = [...images, ...selected].slice(0, 5);
                previews.forEach((url) => URL.revokeObjectURL(url));
                setImages(combined);
                setPreviews(combined.map((f) => URL.createObjectURL(f)));
                if (primaryImageIndex >= combined.length) {
                  setPrimaryImageIndex(0);
                }
              }}
              className="w-full text-xs font-mono file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border file:border-[#0B0B0C] file:bg-[#F4F4F0] file:text-[#0B0B0C] file:font-bold hover:file:bg-[#0B0B0C] hover:file:text-white cursor-pointer"
            />
            {previews.length > 0 && (
              <div className="mt-4 grid grid-cols-3 sm:grid-cols-5 gap-3">
                {previews.map((src, idx) => (
                  <div
                    key={idx}
                    onClick={() => setPrimaryImageIndex(idx)}
                    className={`relative aspect-square rounded-sm overflow-hidden border-2 cursor-pointer group ${
                      primaryImageIndex === idx ? 'border-[#5E369C]' : 'border-[#0B0B0C]/20'
                    }`}
                  >
                    <img src={src} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                    {primaryImageIndex === idx && (
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-[#5E369C] text-white font-mono text-[9px] font-bold uppercase rounded-xs">
                        Utama
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const nextImages = images.filter((_, i) => i !== idx);
                        URL.revokeObjectURL(previews[idx]);
                        const nextPreviews = previews.filter((_, i) => i !== idx);
                        setImages(nextImages);
                        setPreviews(nextPreviews);
                        if (primaryImageIndex >= nextImages.length) {
                          setPrimaryImageIndex(0);
                        }
                      }}
                      className="absolute top-1 right-1 w-5 h-5 bg-[#0B0B0C]/80 text-white text-xs rounded-full flex items-center justify-center hover:bg-[#E11D48] cursor-pointer"
                      title="Hapus foto"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/seller/dashboard?tab=products')}
              className="px-5 py-3 font-mono text-xs font-bold uppercase border border-[#0B0B0C]/30 rounded-sm hover:border-[#0B0B0C] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || isProfileIncomplete}
              className="px-7 py-3 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-xs font-bold uppercase rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Mengunggah...' : 'Terbitkan Iklan →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
