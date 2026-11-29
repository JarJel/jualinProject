import React, { useState, useEffect } from 'react';
import { Button, Input, Textarea, CustomDropdown, ConfirmModal, Snackbar } from '../components/ui';
import { 
  BarChart01, 
  Package, 
  CreditCard01, 
  Settings01, 
  ArrowLeft, 
  LogOut01,
  Plus,
  Trash01,
  Image01,
  Tag01,
  Check
} from '@untitledui/icons';
import api from '../api/client';
import { User } from '../types';
import { OverviewTab } from './seller/OverviewTab';
import { ProductsTab } from './seller/ProductsTab';
import { PaymentStatusTab } from './seller/PaymentStatusTab';
import { SettingsTab } from './seller/SettingsTab';
import { DashboardSidebar } from '../layouts/DashboardSidebar';

interface SellerDashboardProps {
  onNavigate: (path: string) => void;
  user: User | null;
  onUserUpdated: (user: User) => void;
}

type TabType = 'overview' | 'products' | 'payment-status' | 'settings';

interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  listing_type: 'product' | 'service' | 'both';
}

interface ProductItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  listing_type: 'product' | 'service';
  condition?: 'new' | 'used';
  stock?: number;
  pricing_type?: 'fixed' | 'starting_from' | 'negotiable';
  service_duration?: string;
  service_area?: string;
  location?: string;
  status: 'active' | 'draft' | 'sold';
  primary_image_url?: string;
  category?: CategoryItem;
  images?: Array<{ id: number; image_path: string; url: string; is_primary: boolean }>;
}

const VALID_SELLER_TABS: TabType[] = ['overview', 'products', 'payment-status', 'settings'];

export const SellerDashboard: React.FC<SellerDashboardProps> = ({ onNavigate, user, onUserUpdated }) => {
  // Sync tab dengan URL query parameter (?tab=...) agar tetap persisten saat halaman di-refresh
  const [activeTab, setActiveTabState] = useState<TabType>(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab') as TabType;
    if (tabParam && VALID_SELLER_TABS.includes(tabParam)) {
      return tabParam;
    }
    return 'overview';
  });

  const setActiveTab = (tab: TabType) => {
    setActiveTabState(tab);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    window.history.replaceState({}, '', url.toString());
  };

  const [quotaInfo, setQuotaInfo] = useState<{
    active_count: number;
    listing_quota: number;
    remaining_quota: number;
    is_full: boolean;
    current_plan?: { name: string } | null;
  } | null>(null);
  const [boostBalance, setBoostBalance] = useState<number>(0);

  // Listen back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab') as TabType;
      if (tabParam && VALID_SELLER_TABS.includes(tabParam)) {
        setActiveTabState(tabParam);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  const [sellerStatus, setSellerStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Data Produk Seller
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form Tambah Produk/Jasa
  const [formType, setFormType] = useState<'product' | 'service'>('product');
  const [formCategoryId, setFormCategoryId] = useState('');
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formCondition, setFormCondition] = useState<'used' | 'new'>('used');
  const [formStock, setFormStock] = useState('1');
  const [formPricingType, setFormPricingType] = useState<'fixed' | 'starting_from' | 'negotiable'>('fixed');
  const [formDuration, setFormDuration] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [submittingProduct, setSubmittingProduct] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);

  // Form Pengaturan Profil Toko
  const [name, setName] = useState(user?.name || '');
  const [whatsappNumber, setWhatsappNumber] = useState(user?.profile?.whatsapp_number || '');
  const [city, setCity] = useState(user?.profile?.city || '');
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Kompresi otomatis gambar ke WebP di sisi klien
  const compressToWebp = async (file: File): Promise<File> => {
    return new Promise((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxDimension = 1400;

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
                const webpFile = new File([blob], file.name.replace(/\.[^/.]+$/, '') + '.webp', {
                  type: 'image/webp',
                  lastModified: Date.now(),
                });
                resolve(webpFile);
              } else {
                resolve(file);
              }
            },
            'image/webp',
            0.85
          );
        } else {
          resolve(file);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };

      img.src = objectUrl;
    });
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [resStatus, resProfile, resCats, resQuota] = await Promise.all([
        api.get<any>('/seller/activation/status').catch(() => null),
        api.get<{ user: User }>('/user/profile').catch(() => null),
        api.get<{ categories: CategoryItem[] }>('/categories').catch(() => ({ categories: [] })),
        api.get<any>('/seller/quota').catch(() => null),
      ]);

      if (resStatus) setSellerStatus(resStatus);
      if (resQuota) {
        if (resQuota.quota) setQuotaInfo(resQuota.quota);
        if (typeof resQuota.boost_balance === 'number') setBoostBalance(resQuota.boost_balance);
      }
      if (resCats?.categories) setCategories(resCats.categories);
      if (resProfile?.user) {
        onUserUpdated(resProfile.user);
        setName(resProfile.user.name);
        if (resProfile.user.profile) {
          setWhatsappNumber(resProfile.user.profile.whatsapp_number || '');
          setCity(resProfile.user.profile.city || '');
          setBio(resProfile.user.profile.bio || '');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await api.get<{ data: ProductItem[] }>('/seller/products', {
        params: { per_page: 100 },
      });
      if (res?.data) {
        setProducts(res.data);
      }
    } catch {
      // Abaikan jika belum ada produk
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    if (!api.getToken()) {
      onNavigate('/login');
      return;
    }
    loadData();
    loadProducts();
  }, []);

  const isSellerActive = 
    sellerStatus?.is_seller || 
    sellerStatus?.seller_account?.status === 'active' || 
    sellerStatus?.latest_payment?.payment_status === 'approved' ||
    user?.roles?.some(r => r.name === 'seller') ||
    user?.seller_account?.status === 'active' ||
    user?.sellerAccount?.status === 'active';

  const isPaymentApproved = sellerStatus?.latest_payment?.payment_status === 'approved';
  const isPaymentPending = sellerStatus?.latest_payment?.payment_status === 'pending';

  // Handler Pilih Banyak Gambar (Maksimal 5 foto)
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files);

    if (selectedImages.length + newFiles.length > 5) {
      setProductError('Maksimal hanya dapat mengunggah 5 foto per item.');
      return;
    }

    setProductError(null);
    const combined = [...selectedImages, ...newFiles].slice(0, 5);
    setSelectedImages(combined);

    // Update URL preview
    const urls = combined.map(file => URL.createObjectURL(file));
    setPreviewImages(urls);
  };

  const removeImageAt = (index: number) => {
    const updatedFiles = selectedImages.filter((_, i) => i !== index);
    setSelectedImages(updatedFiles);

    URL.revokeObjectURL(previewImages[index]);
    setPreviewImages(previewImages.filter((_, i) => i !== index));
  };

  // Submit Form Tambah Produk
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProductError(null);

    if (!formCategoryId) {
      setProductError('Silakan pilih kategori yang sesuai.');
      return;
    }

    if (selectedImages.length === 0) {
      setProductError('Minimal unggah 1 foto untuk produk atau jasa Anda.');
      return;
    }

    setSubmittingProduct(true);

    try {
      // Kompres seluruh foto terpilih ke WebP
      const compressedFiles = await Promise.all(
        selectedImages.map(file => compressToWebp(file))
      );

      const formData = new FormData();
      formData.append('listing_type', formType);
      formData.append('category_id', formCategoryId);
      formData.append('name', formName);
      formData.append('description', formDescription);
      formData.append('price', formPrice);
      formData.append('location', formLocation || (user?.profile?.city || ''));

      if (formType === 'product') {
        formData.append('condition', formCondition);
        formData.append('stock', formStock);
      } else {
        formData.append('pricing_type', formPricingType);
        if (formDuration) formData.append('service_duration', formDuration);
      }

      compressedFiles.forEach((file) => {
        formData.append('images[]', file);
      });

      await api.post('/seller/products', formData);

      // Reset form & reload katalog
      setShowAddModal(false);
      setFormName('');
      setFormDescription('');
      setFormPrice('');
      setFormDuration('');
      setSelectedImages([]);
      setPreviewImages([]);
      loadProducts();
    } catch (err: any) {
      let msg = 'Gagal menerbitkan produk.';
      if (err?.data?.errors) {
        msg = Object.values(err.data.errors).flat().join(' ');
      } else if (err?.data?.message) {
        msg = err.data.message;
      }
      setProductError(msg);
    } finally {
      setSubmittingProduct(false);
    }
  };

  // Confirm Modal State
  const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
  const [snackbar, setSnackbar] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showSnackbar = (type: 'success' | 'error', text: string) => {
    setSnackbar({ type, text });
    setTimeout(() => {
      setSnackbar(null);
    }, 3500);
  };

  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    variant: 'danger' | 'primary' | 'warning';
    onConfirm: () => Promise<void> | void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Ya, Lanjutkan',
    variant: 'primary',
    onConfirm: () => {},
  });

  const handleDeleteProduct = (id: number) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Hapus Produk?',
      message: 'Yakin ingin menghapus produk ini dari etalase toko? Tindakan ini tidak dapat dibatalkan.',
      confirmLabel: 'Ya, Hapus',
      variant: 'danger',
      onConfirm: async () => {
        try {
          setConfirmLoading(true);
          await api.delete(`/seller/products/${id}`);
          setProducts(prev => prev.filter(p => p.id !== id));
          showSnackbar('success', 'Produk berhasil dihapus dari etalase.');
        } catch (err: any) {
          showSnackbar('error', err?.data?.message || 'Gagal menghapus produk.');
        } finally {
          setConfirmLoading(false);
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const handleMarkAsSold = (id: number) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Tandai Produk Terjual?',
      message: 'Tandai produk ini sebagai TERJUAL? Iklan tidak akan tampil lagi di katalog publik.',
      confirmLabel: 'Ya, Terjual',
      variant: 'primary',
      onConfirm: async () => {
        try {
          setConfirmLoading(true);
          await api.put(`/seller/products/${id}`, { status: 'sold' });
          setProducts(prev => prev.map(p => (p.id === id ? { ...p, status: 'sold' } : p)));
          showSnackbar('success', 'Produk berhasil ditandai sebagai TERJUAL.');
        } catch (err: any) {
          showSnackbar('error', err?.data?.message || 'Gagal memperbarui status produk.');
        } finally {
          setConfirmLoading(false);
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const handleBoostProduct = (id: number) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Promosikan Produk (Boost)?',
      message: `Gunakan 1 saldo boost (tersisa ${boostBalance}) untuk mempromosikan listing ini di katalog?`,
      confirmLabel: 'Ya, Boost Sekarang',
      variant: 'primary',
      onConfirm: async () => {
        try {
          setConfirmLoading(true);
          const res = await api.post<any>(`/seller/products/${id}/boost`, {});
          if (typeof res?.remaining_balance === 'number') {
            setBoostBalance(res.remaining_balance);
          } else {
            setBoostBalance(prev => Math.max(0, prev - 1));
          }
          showSnackbar('success', res?.message || 'Listing berhasil dipromosikan!');
        } catch (err: any) {
          showSnackbar('error', err?.data?.message || 'Gagal mempromosikan listing.');
        } finally {
          setConfirmLoading(false);
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);

    try {
      setSavingProfile(true);
      const res = await api.put<{ message: string; user: User }>('/user/profile', {
        name,
        whatsapp_number: whatsappNumber,
        city,
        bio,
      });

      setProfileMsg({ type: 'success', text: 'Perubahan profil berhasil disimpan.' });
      if (res.user) onUserUpdated(res.user);
    } catch (err: any) {
      setProfileMsg({ type: 'error', text: err?.data?.message || 'Gagal menyimpan profil.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Abaikan jika token expired
    } finally {
      api.clearToken();
      onNavigate('/');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F4F0] flex flex-col items-center justify-center p-8">
        <div className="w-10 h-10 border-4 border-[#0B0B0C] border-t-transparent rounded-sm animate-spin mb-4"></div>
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0B0B0C]/70">
          Memuat Dashboard Seller...
        </p>
      </div>
    );
  }

  const filteredCategories = categories.filter(c => c.listing_type === formType || c.listing_type === 'both');

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#0B0B0C] flex flex-col md:flex-row font-sans selection:bg-[#5E369C] selection:text-[#FAF7FC]">
      
      {/* 1. SIDEBAR (NEO-BRUTALIST EDITORIAL)                      */}
      <aside className="w-full md:w-64 md:sticky md:top-0 md:h-screen bg-white border-b md:border-b-0 md:border-r border-[#0B0B0C]/15 flex flex-col justify-between shrink-0 overflow-y-auto">
        <div>
          {/* Header Toko */}
          <div className="p-5 border-b border-[#0B0B0C]/15">
            <div className="flex items-center gap-2.5">
              <img 
                src="/images/logo-baru.png" 
                alt="Jualin" 
                className="h-12 w-auto object-contain"
              />
              <span className="font-mono text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-sm bg-[#0B0B0C] text-[#E1BEEF]">
                Seller Hub
              </span>
            </div>
          </div>

          {/* User Profile Card */}
          <div className="p-3.5 mx-4 my-4 rounded-sm bg-[#F4F4F0] border border-[#0B0B0C]/20 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xs bg-[#0B0B0C] text-[#E1BEEF] flex items-center justify-center font-display font-bold text-sm shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
            </div>
            <div className="min-w-0">
              <p className="font-display text-xs font-bold text-[#0B0B0C] truncate">{user?.name}</p>
              <span className="font-mono text-[10px] text-[#0B0B0C]/65 block uppercase">
                {isSellerActive ? 'Seller Aktif' : isPaymentPending ? 'Menunggu Review' : 'Belum Bayar'}
              </span>
            </div>
          </div>

          {/* Navigasi Sidebar */}
          <nav className="p-4 space-y-2">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`w-full text-left px-3.5 py-2.5 rounded-sm font-mono text-xs font-bold transition-all flex items-center gap-3 cursor-pointer border ${
                activeTab === 'overview'
                  ? 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C] shadow-[3px_3px_0px_0px_#5E369C]'
                  : 'bg-white text-[#0B0B0C]/75 border-transparent hover:border-[#0B0B0C]/20 hover:bg-[#F4F4F0] hover:text-[#0B0B0C]'
              }`}
            >
              <BarChart01 className={`w-4 h-4 shrink-0 ${activeTab === 'overview' ? 'text-[#E1BEEF]' : 'text-[#0B0B0C]/60'}`} />
              <span>Ringkasan</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`w-full text-left px-3.5 py-2.5 rounded-sm font-mono text-xs font-bold transition-all flex items-center gap-3 cursor-pointer border ${
                activeTab === 'products'
                  ? 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C] shadow-[3px_3px_0px_0px_#5E369C]'
                  : 'bg-white text-[#0B0B0C]/75 border-transparent hover:border-[#0B0B0C]/20 hover:bg-[#F4F4F0] hover:text-[#0B0B0C]'
              }`}
            >
              <Package className={`w-4 h-4 shrink-0 ${activeTab === 'products' ? 'text-[#E1BEEF]' : 'text-[#0B0B0C]/60'}`} />
              <span>Katalog Produk</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('payment-status')}
              className={`w-full text-left px-3.5 py-2.5 rounded-sm font-mono text-xs font-bold transition-all flex items-center gap-3 cursor-pointer border ${
                activeTab === 'payment-status'
                  ? 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C] shadow-[3px_3px_0px_0px_#5E369C]'
                  : 'bg-white text-[#0B0B0C]/75 border-transparent hover:border-[#0B0B0C]/20 hover:bg-[#F4F4F0] hover:text-[#0B0B0C]'
              }`}
            >
              <CreditCard01 className={`w-4 h-4 shrink-0 ${activeTab === 'payment-status' ? 'text-[#E1BEEF]' : 'text-[#0B0B0C]/60'}`} />
              <span>Status Pembayaran</span>
            </button>

            <div className="pt-2 my-2 border-t border-[#0B0B0C]/15" />

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`w-full text-left px-3.5 py-2.5 rounded-sm font-mono text-xs font-bold transition-all flex items-center gap-3 cursor-pointer border ${
                activeTab === 'settings'
                  ? 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C] shadow-[3px_3px_0px_0px_#5E369C]'
                  : 'bg-white text-[#0B0B0C]/75 border-transparent hover:border-[#0B0B0C]/20 hover:bg-[#F4F4F0] hover:text-[#0B0B0C]'
              }`}
            >
              <Settings01 className={`w-4 h-4 shrink-0 ${activeTab === 'settings' ? 'text-[#E1BEEF]' : 'text-[#0B0B0C]/60'}`} />
              <span>Pengaturan Profil</span>
            </button>
          </nav>
        </div>

        {/* Footer Sidebar */}
        <div className="p-4 border-t border-[#0B0B0C]/15 space-y-1.5">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full text-left px-3.5 py-2.5 rounded-sm font-mono text-xs font-semibold text-[#0B0B0C]/75 hover:bg-[#F4F4F0] hover:text-[#0B0B0C] flex items-center gap-2.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#0B0B0C]/60" />
            <span>Marketplace Pembeli</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full text-left px-3.5 py-2.5 rounded-sm font-mono text-xs font-semibold text-[#E11D48] hover:bg-rose-50 flex items-center gap-2.5 transition-colors cursor-pointer"
          >
            <LogOut01 className="w-4 h-4 text-[#E11D48]" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>

      {/* ========================================================= */}
      {/* 2. AREA KONTEN DASHBOARD                                  */}
      {/* ========================================================= */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-6 sm:px-10 py-10">

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <OverviewTab
              isSellerActive={isSellerActive}
              isPaymentPending={isPaymentPending}
              products={products}
              quotaInfo={quotaInfo}
              boostBalance={boostBalance}
              onNavigate={onNavigate}
              onOpenAddModal={() => {
                if (!whatsappNumber.trim() || !city.trim()) {
                  setProfileMsg({
                    type: 'error',
                    text: 'Wajib lengkapi Nomor WhatsApp dan Lokasi Kampus/Kota sebelum mengunggah produk.',
                  });
                  setActiveTab('settings');
                  return;
                }
                onNavigate('/seller/products/create');
              }}
            />
          )}

          {/* TAB 2: PRODUCTS (KATALOG PRODUK SELLER) */}
          {activeTab === 'products' && (
            <ProductsTab
              isSellerActive={isSellerActive}
              loadingProducts={loadingProducts}
              products={products}
              quotaInfo={quotaInfo}
              boostBalance={boostBalance}
              onOpenAddModal={() => {
                if (!whatsappNumber.trim() || !city.trim()) {
                  setProfileMsg({
                    type: 'error',
                    text: 'Wajib lengkapi Nomor WhatsApp dan Lokasi Kampus/Kota sebelum mengunggah produk.',
                  });
                  setActiveTab('settings');
                  return;
                }
                onNavigate('/seller/products/create');
              }}
              onDeleteProduct={handleDeleteProduct}
              onMarkAsSold={handleMarkAsSold}
              onBoostProduct={handleBoostProduct}
            />
          )}

          {/* TAB 3: PAYMENT STATUS */}
          {activeTab === 'payment-status' && (
            <PaymentStatusTab
              sellerStatus={sellerStatus}
              quotaInfo={quotaInfo}
              boostBalance={boostBalance}
              onNavigate={onNavigate}
            />
          )}

          {/* TAB 4: SETTINGS (PROFIL SELLER) */}
          {activeTab === 'settings' && (
            <SettingsTab
              name={name}
              onNameChange={setName}
              whatsappNumber={whatsappNumber}
              onWhatsappNumberChange={setWhatsappNumber}
              city={city}
              onCityChange={setCity}
              bio={bio}
              onBioChange={setBio}
              savingProfile={savingProfile}
              profileMsg={profileMsg}
              onSaveProfile={handleSaveProfile}
            />
          )}

        </div>
      </main>

      {/* ========================================================= */}
      {/* 3. MODAL TAMBAH PRODUK / JASA (Hingga 5 Foto)              */}
      {/* ========================================================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Terisolasi (GPU composite layer statis tanpa re-rasterizing saat modal di-scroll) */}
          <div 
            className="fixed inset-0 bg-[#1F1235]/50 backdrop-blur-[4px] will-change-transform pointer-events-auto transition-opacity" 
            onClick={() => setShowAddModal(false)}
          />

          {/* Modal Container: Diisolasi dalam contain-paint & will-change-scroll agar scroll lancar 60 FPS */}
          <div className="relative z-10 bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 my-auto shadow-2xl border border-[#EAE2F2] max-h-[90vh] overflow-y-auto overscroll-contain transform-gpu [contain:paint]">
            <div className="flex justify-between items-center pb-4 border-b border-[#EAE2F2] mb-6">
              <div>
                <h2 className="text-lg font-bold text-[#1F1235]">Pasang Iklan Produk / Jasa</h2>
                <p className="text-xs text-[#6E5D85]">Isi detail barang yang ingin Anda jual ke mahasiswa lain</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-[#8A7A9E] hover:text-[#1F1235] text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            {productError && (
              <div className="p-4 bg-[#FFF1F2] border border-[#E11D48]/30 rounded-xl text-xs text-[#9F1239] mb-5">
                {productError}
              </div>
            )}

            <form onSubmit={handleCreateProduct} className="space-y-5">
              {/* Jenis Iklan */}
              <div>
                <label className="block text-xs font-bold text-[#1F1235] mb-2">Tipe Penawaran</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => { setFormType('product'); setFormCategoryId(''); }}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-colors flex items-center justify-center gap-2 ${
                      formType === 'product'
                        ? 'bg-[#5E369C] text-white border-[#5E369C]'
                        : 'bg-white text-[#6E5D85] border-[#EAE2F2] hover:bg-[#FAF7FC]'
                    }`}
                  >
                    <Package className="w-4 h-4" /> Barang Fisik
                  </button>
                  <button
                    type="button"
                    onClick={() => { setFormType('service'); setFormCategoryId(''); }}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-colors flex items-center justify-center gap-2 ${
                      formType === 'service'
                        ? 'bg-[#5E369C] text-white border-[#5E369C]'
                        : 'bg-white text-[#6E5D85] border-[#EAE2F2] hover:bg-[#FAF7FC]'
                    }`}
                  >
                    <Tag01 className="w-4 h-4" /> Jasa / Freelance
                  </button>
                </div>
              </div>

              {/* Kategori */}
              <div>
                <CustomDropdown
                  label="Kategori"
                  required
                  placeholder="-- Pilih Kategori Produk / Jasa --"
                  value={formCategoryId}
                  onChange={(val) => setFormCategoryId(val)}
                  options={filteredCategories.map((cat) => ({
                    value: cat.id,
                    label: cat.name,
                    badge: cat.listing_type === 'product' ? 'Barang' : cat.listing_type === 'service' ? 'Jasa' : 'Umum',
                  }))}
                />
              </div>

              <Input
                label="Nama Produk / Jasa"
                type="text"
                placeholder={formType === 'product' ? 'Contoh: Buku Kalkulus Purcell Edisi 9' : 'Contoh: Jasa Pembuatan Website Skripsi'}
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Harga / Tarif (Rp)"
                  type="number"
                  placeholder="50000"
                  required
                  min="0"
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                />

                {formType === 'product' ? (
                  <div>
                    <CustomDropdown
                      label="Kondisi Barang"
                      value={formCondition}
                      onChange={(val) => setFormCondition(val as any)}
                      options={[
                        { value: 'used', label: 'Bekas (Second Hand)', description: 'Masih layak pakai, kondisi wajar' },
                        { value: 'new', label: 'Baru (Brand New)', description: 'Belum pernah dipakai / segel' },
                      ]}
                    />
                  </div>
                ) : (
                  <div>
                    <CustomDropdown
                      label="Tipe Tarif"
                      value={formPricingType}
                      onChange={(val) => setFormPricingType(val as any)}
                      options={[
                        { value: 'fixed', label: 'Harga Pas (Fixed)', description: 'Tarif sudah baku' },
                        { value: 'starting_from', label: 'Mulai Dari', description: 'Tergantung kompleksitas' },
                        { value: 'negotiable', label: 'Bisa Nego', description: 'Dapat dinegosiasikan' },
                      ]}
                    />
                  </div>
                )}
              </div>

              {formType === 'service' && (
                <Input
                  label="Estimasi Durasi / Satuan Waktu (Opsional)"
                  type="text"
                  placeholder="Contoh: per halaman, 2 hari pengerjaan"
                  value={formDuration}
                  onChange={(e) => setFormDuration(e.target.value)}
                />
              )}

              <Textarea
                label="Deskripsi Lengkap"
                placeholder="Jelaskan kondisi fisik barang, kelengkapan, minus, atau cakupan layanan jasa..."
                rows={4}
                required
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
              />

              {/* Upload Foto (Maksimal 5 Foto) */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold text-[#1F1235]">
                    Foto Produk ({selectedImages.length}/5)
                  </label>
                  <span className="text-[10px] text-[#8A7A9E]">Kompresi WebP otomatis</span>
                </div>

                {/* Previews Grid */}
                <div className="grid grid-cols-5 gap-3 mb-3">
                  {previewImages.map((src, idx) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-[#EAE2F2] group">
                      <img src={src} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImageAt(idx)}
                        className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Hapus Foto"
                      >
                        <Trash01 className="w-3 h-3" />
                      </button>
                      {idx === 0 && (
                        <span className="absolute bottom-1 left-1 bg-[#5E369C] text-white text-[8px] font-bold px-1.5 py-0.5 rounded">
                          Utama
                        </span>
                      )}
                    </div>
                  ))}

                  {selectedImages.length < 5 && (
                    <label className="aspect-square rounded-xl border-2 border-dashed border-[#CE93D8] hover:border-[#5E369C] bg-[#FAF7FC] flex flex-col items-center justify-center cursor-pointer transition-colors">
                      <Image01 className="w-5 h-5 text-[#5E369C] mb-1" />
                      <span className="text-[10px] font-bold text-[#5E369C]">+ Foto</span>
                      <input
                        type="file"
                        multiple
                        accept="image/png, image/jpeg, image/jpg, image/webp"
                        className="hidden"
                        onChange={handleImageChange}
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#EAE2F2] flex justify-end gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAddModal(false)}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={submittingProduct}
                >
                  Terbitkan Iklan Sekarang &rarr;
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Snackbar Notifikasi Kanan Atas */}
      <Snackbar message={snackbar} onClose={() => setSnackbar(null)} />

      {/* Reusable Confirm Modal */}
      <ConfirmModal
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        variant={confirmDialog.variant}
        isLoading={confirmLoading}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
      />

    </div>
  );
};

export default SellerDashboard;
