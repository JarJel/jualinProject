import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { Category } from '../../types';
import { compressImageToWebp } from '../../utils/imageCompression';

interface EditProductPageProps {
  onNavigate: (path: string) => void;
}

interface ExistingImage {
  id: number;
  image_url?: string;
  image_path: string;
  is_primary: boolean;
}

export const EditProductPage: React.FC<EditProductPageProps> = ({ onNavigate }) => {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [listingType, setListingType] = useState<'product' | 'service'>('product');
  const [categoryId, setCategoryId] = useState<string>('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState<'new' | 'used'>('used');
  const [stock, setStock] = useState('1');
  const [pricingType, setPricingType] = useState<'fixed' | 'starting_from' | 'negotiable'>('fixed');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState<'active' | 'draft' | 'sold'>('active');

  const [existingImages, setExistingImages] = useState<ExistingImage[]>([]);
  const [deletedImageIds, setDeletedImageIds] = useState<number[]>([]);
  const [primaryImageId, setPrimaryImageId] = useState<number | null>(null);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      newPreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [newPreviews]);

  useEffect(() => {
    if (!productId) {
      onNavigate('/seller/dashboard?tab=products');
      return;
    }

    const loadData = async () => {
      try {
        setLoading(true);
        const [catRes, prodRes] = await Promise.all([
          api.get<{ categories?: Category[] } | Category[]>('/categories'),
          api.get<{ product: any }>(`/seller/products/${productId}`),
        ]);

        const catList = Array.isArray(catRes) ? catRes : catRes?.categories || [];
        setCategories(catList);

        const p = prodRes?.product;
        if (p) {
          setListingType(p.listing_type || 'product');
          setCategoryId(String(p.category_id || ''));
          setName(p.name || '');
          setPrice(String(Number(p.price || 0)));
          setCondition(p.condition || 'used');
          setStock(String(p.stock ?? 1));
          setPricingType(p.pricing_type || 'fixed');
          setDescription(p.description || '');
          setLocation(p.location || '');
          setStatus(p.status || 'active');
          const imgs: ExistingImage[] = p.images || [];
          setExistingImages(imgs);
          const primary = imgs.find((i) => i.is_primary) || imgs[0];
          if (primary) setPrimaryImageId(primary.id);
        }
      } catch {
        setErrorMsg('Gagal memuat data produk untuk diedit.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) return;
    setErrorMsg(null);

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('_method', 'PUT');
      formData.append('category_id', categoryId);
      formData.append('name', name);
      formData.append('price', price);
      formData.append('description', description);
      formData.append('status', status);
      if (listingType === 'product') {
        formData.append('condition', condition);
        formData.append('stock', stock || '1');
      } else {
        formData.append('pricing_type', pricingType);
      }
      if (location.trim()) {
        formData.append('location', location.trim());
      }
      if (primaryImageId) {
        formData.append('primary_image_id', String(primaryImageId));
      }
      deletedImageIds.forEach((id) => {
        formData.append('delete_image_ids[]', String(id));
      });
      if (newImages.length > 0) {
        const compressed = await Promise.all(newImages.map((f) => compressImageToWebp(f)));
        compressed.forEach((file) => {
          formData.append('images[]', file);
        });
      }

      await api.post(`/seller/products/${productId}`, formData);
      sessionStorage.setItem(
        'global_snackbar',
        JSON.stringify({ type: 'success', text: 'Perubahan produk berhasil disimpan!' })
      );
      onNavigate('/seller/dashboard?tab=products');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Gagal memperbarui produk.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F4F0] flex flex-col items-center justify-center p-8">
        <div className="w-8 h-8 border-2 border-[#0B0B0C] border-t-transparent rounded-full animate-spin mb-3" />
        <p className="font-mono text-xs text-[#0B0B0C]/60">Memuat data produk...</p>
      </div>
    );
  }

  const remainingSlots = Math.max(0, 5 - existingImages.length);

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
          <h1 className="font-display text-3xl font-bold text-[#0B0B0C]">Edit Produk / Jasa</h1>
          <p className="text-sm text-[#0B0B0C]/65 mt-1">
            Perbarui informasi harga, stok, status, atau kelola foto iklan Anda.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-[#FFF1F2] border border-[#E11D48]/40 rounded-sm text-xs font-medium text-[#9F1239]">
            {errorMsg}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 sm:p-8 rounded-sm border border-[#0B0B0C] shadow-[6px_6px_0px_0px_#5E369C] space-y-6"
        >
          <div className="grid sm:grid-cols-2 gap-4">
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
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                Status Iklan
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'active' | 'draft' | 'sold')}
                className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
              >
                <option value="active">Aktif (Tayang di Katalog)</option>
                <option value="draft">Draft (Disembunyikan Sementara)</option>
                <option value="sold">Terjual</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
              Nama Produk / Jasa *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                Harga / Tarif (Rp) *
              </label>
              <input
                type="number"
                required
                min={0}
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
                    Stok *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm font-mono focus:outline-none focus:border-[#0B0B0C]"
                  />
                </div>
              </>
            ) : (
              <div className="sm:col-span-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
                  Skema Tarif Jasa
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
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 mb-1.5 font-semibold">
              Titik COD Kampus
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
            />
          </div>

          {/* Foto Eksisting & Upload Foto Baru */}
          <div className="space-y-3">
            <label className="block font-mono text-xs uppercase tracking-wider text-[#0B0B0C]/75 font-semibold">
              Kelola Foto Produk (Maksimal 5)
            </label>

            {existingImages.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {existingImages.map((img) => {
                  const src = img.image_url || `/storage/${img.image_path}`;
                  const isPrimary = primaryImageId === img.id;
                  return (
                    <div
                      key={img.id}
                      onClick={() => setPrimaryImageId(img.id)}
                      className={`relative aspect-square rounded-sm overflow-hidden border-2 cursor-pointer ${
                        isPrimary ? 'border-[#5E369C]' : 'border-[#0B0B0C]/20'
                      }`}
                    >
                      <img src={src} alt="Foto produk" className="w-full h-full object-cover" />
                      {isPrimary && (
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-[#5E369C] text-white font-mono text-[9px] font-bold uppercase rounded-xs">
                          Utama
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletedImageIds((prev) => [...prev, img.id]);
                          setExistingImages((prev) => prev.filter((item) => item.id !== img.id));
                          if (primaryImageId === img.id) setPrimaryImageId(null);
                        }}
                        className="absolute top-1 right-1 w-5 h-5 bg-[#0B0B0C]/80 text-white text-xs rounded-full flex items-center justify-center hover:bg-[#E11D48] cursor-pointer"
                        title="Hapus foto"
                      >
                        &times;
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {remainingSlots > 0 && (
              <div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/jpg,image/webp"
                  multiple
                  onChange={(e) => {
                    const selected = Array.from(e.target.files || []);
                    if (selected.length === 0) return;
                    const combined = [...newImages, ...selected].slice(0, remainingSlots);
                    newPreviews.forEach((url) => URL.revokeObjectURL(url));
                    setNewImages(combined);
                    setNewPreviews(combined.map((f) => URL.createObjectURL(f)));
                  }}
                  className="w-full text-xs font-mono file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border file:border-[#0B0B0C] file:bg-[#F4F4F0] file:text-[#0B0B0C] file:font-bold hover:file:bg-[#0B0B0C] hover:file:text-white cursor-pointer"
                />
                {newPreviews.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 sm:grid-cols-5 gap-3">
                    {newPreviews.map((src, idx) => (
                      <div key={idx} className="relative aspect-square rounded-sm overflow-hidden border border-[#0B0B0C]/25">
                        <img src={src} alt={`Baru ${idx + 1}`} className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-[9px] font-bold uppercase rounded-xs">
                          Baru
                        </span>
                      </div>
                    ))}
                  </div>
                )}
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
              disabled={submitting}
              className="px-7 py-3 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-xs font-bold uppercase rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Perubahan →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
