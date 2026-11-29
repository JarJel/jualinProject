import React, { useState, useEffect } from 'react';
import api from '../../api/client';

export interface AdminSellerPlan {
  id: number;
  name: string;
  slug: string;
  price: number;
  listing_quota: number;
  bonus_boost_quantity: number;
  bonus_boost_duration_days: number;
  is_active: boolean;
}

export const AdminPlansTab: React.FC = () => {
  const [plans, setPlans] = useState<AdminSellerPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [price, setPrice] = useState('');
  const [listingQuota, setListingQuota] = useState('');
  const [bonusQty, setBonusQty] = useState('0');
  const [bonusDays, setBonusDays] = useState('0');
  const [isActive, setIsActive] = useState(true);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const res = await api.get<{ plans: AdminSellerPlan[] }>('/admin/plans');
      setPlans(res.plans || []);
    } catch {
      setErrorMsg('Gagal memuat daftar paket seller.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setPrice('');
    setListingQuota('');
    setBonusQty('0');
    setBonusDays('0');
    setIsActive(true);
    setShowForm(false);
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (plan: AdminSellerPlan) => {
    setEditingId(plan.id);
    setName(plan.name);
    setSlug(plan.slug);
    setPrice(String(plan.price));
    setListingQuota(String(plan.listing_quota));
    setBonusQty(String(plan.bonus_boost_quantity));
    setBonusDays(String(plan.bonus_boost_duration_days));
    setIsActive(plan.is_active);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const payload = {
      name: name.trim(),
      slug: slug.trim() || undefined,
      price: Number(price),
      listing_quota: Number(listingQuota),
      bonus_boost_quantity: Number(bonusQty || 0),
      bonus_boost_duration_days: Number(bonusDays || 0),
      is_active: isActive,
    };

    try {
      setSaving(true);
      if (editingId) {
        await api.put(`/admin/plans/${editingId}`, payload);
        setSuccessMsg('Paket seller berhasil diperbarui.');
      } else {
        await api.post('/admin/plans', payload);
        setSuccessMsg('Paket seller baru berhasil ditambahkan.');
      }
      resetForm();
      await fetchPlans();
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Gagal menyimpan paket seller.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (plan: AdminSellerPlan) => {
    if (!window.confirm(`Hapus paket "${plan.name}"?`)) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await api.delete(`/admin/plans/${plan.id}`);
      setSuccessMsg(`Paket "${plan.name}" berhasil dihapus.`);
      await fetchPlans();
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Gagal menghapus paket seller.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B0B0C]">Kelola Paket Seller</h1>
          <p className="text-xs text-[#0B0B0C]/65 mt-1">
            Perubahan paket di sini otomatis tampil di halaman Aktivasi Seller dan Dashboard Seller.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="px-4 py-2.5 bg-[#0B0B0C] text-[#E1BEEF] font-mono text-xs font-bold uppercase rounded-sm hover:bg-[#5E369C] hover:text-white transition-colors cursor-pointer shrink-0"
        >
          + Tambah Paket
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-[#FFF1F2] border border-[#E11D48]/40 rounded-sm text-xs text-[#9F1239]">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="p-3.5 bg-[#ECFDF5] border border-[#10B981]/40 rounded-sm text-xs text-[#065F46]">
          {successMsg}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-sm border border-[#0B0B0C] shadow-[4px_4px_0px_0px_#5E369C] space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#0B0B0C]/15 pb-3">
            <h2 className="font-display font-bold text-lg text-[#0B0B0C]">
              {editingId ? 'Edit Paket Seller' : 'Tambah Paket Seller Baru'}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="font-mono text-xs text-[#0B0B0C]/60 hover:text-[#0B0B0C] cursor-pointer"
            >
              Batal
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#0B0B0C]/75 mb-1 font-semibold">
                Nama Paket
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Pro"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm focus:outline-none focus:border-[#0B0B0C]"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#0B0B0C]/75 mb-1 font-semibold">
                Slug (Opsional)
              </label>
              <input
                type="text"
                placeholder="otomatis dari nama"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full h-10 px-3 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm font-mono focus:outline-none focus:border-[#0B0B0C]"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#0B0B0C]/75 mb-1 font-semibold">
                Harga (Rp)
              </label>
              <input
                type="number"
                required
                min={0}
                placeholder="10000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full h-10 px-3 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm font-mono focus:outline-none focus:border-[#0B0B0C]"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#0B0B0C]/75 mb-1 font-semibold">
                Kuota Listing Aktif
              </label>
              <input
                type="number"
                required
                min={1}
                placeholder="30"
                value={listingQuota}
                onChange={(e) => setListingQuota(e.target.value)}
                className="w-full h-10 px-3 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm font-mono focus:outline-none focus:border-[#0B0B0C]"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#0B0B0C]/75 mb-1 font-semibold">
                Bonus Boost (Qty)
              </label>
              <input
                type="number"
                min={0}
                value={bonusQty}
                onChange={(e) => setBonusQty(e.target.value)}
                className="w-full h-10 px-3 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm font-mono focus:outline-none focus:border-[#0B0B0C]"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#0B0B0C]/75 mb-1 font-semibold">
                Durasi Boost (Hari)
              </label>
              <input
                type="number"
                min={0}
                value={bonusDays}
                onChange={(e) => setBonusDays(e.target.value)}
                className="w-full h-10 px-3 bg-[#F4F4F0] border border-[#0B0B0C]/30 rounded-sm text-sm font-mono focus:outline-none focus:border-[#0B0B0C]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-mono cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-[#5E369C]"
              />
              <span>Aktifkan Paket</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#5E369C] text-white font-mono text-xs font-bold uppercase rounded-sm hover:bg-[#0B0B0C] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Buat Paket'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="p-8 bg-white rounded-sm border border-[#0B0B0C]/20 font-mono text-xs text-[#0B0B0C]/60">
          Memuat daftar paket...
        </div>
      ) : (
        <div className="bg-white rounded-sm border border-[#0B0B0C]/20 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#0B0B0C]/15 bg-[#F4F4F0] font-mono text-[11px] uppercase text-[#0B0B0C]/70">
                <th className="py-3 px-4">Paket</th>
                <th className="py-3 px-4">Harga</th>
                <th className="py-3 px-4">Kuota Listing</th>
                <th className="py-3 px-4">Bonus Boost</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B0B0C]/10 text-sm">
              {plans.map((plan) => (
                <tr key={plan.id} className="hover:bg-[#FAF7FC]">
                  <td className="py-3.5 px-4">
                    <p className="font-display font-bold text-[#0B0B0C]">{plan.name}</p>
                    <p className="font-mono text-[11px] text-[#0B0B0C]/50">{plan.slug}</p>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-[#5E369C]">
                    Rp {Number(plan.price).toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs">{plan.listing_quota} Listing</td>
                  <td className="py-3.5 px-4 font-mono text-xs">
                    {plan.bonus_boost_quantity > 0
                      ? `${plan.bonus_boost_quantity} Boost (${plan.bonus_boost_duration_days} hari)`
                      : 'Tanpa bonus'}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block font-mono text-[10px] uppercase px-2 py-0.5 rounded-sm font-bold ${
                        plan.is_active
                          ? 'bg-[#ECFDF5] text-[#065F46]'
                          : 'bg-[#0B0B0C]/10 text-[#0B0B0C]/60'
                      }`}
                    >
                      {plan.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(plan)}
                      className="px-2.5 py-1 font-mono text-[11px] border border-[#0B0B0C]/30 rounded-sm hover:bg-[#0B0B0C] hover:text-white transition-colors cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(plan)}
                      className="px-2.5 py-1 font-mono text-[11px] border border-[#E11D48]/40 text-[#E11D48] rounded-sm hover:bg-[#E11D48] hover:text-white transition-colors cursor-pointer"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
