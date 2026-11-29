import React from 'react';
import { Button, CustomDropdown, SearchableCombobox } from '../../components/ui';
import { SearchLg, ChevronLeft, ChevronRight, SlashCircle01, CheckCircle } from '@untitledui/icons';
import { User } from '../../types';

interface UsersTabProps {
  currentUser: User | null;
  users: any[];
  loading: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  role: string;
  onRoleChange: (val: string) => void;
  status: string;
  onStatusChange: (val: string) => void;
  university: string;
  onUniversityChange: (val: string) => void;
  universities: any[];
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onModerateUser: (id: number, action: 'suspend' | 'activate') => void;
}

export const UsersTab: React.FC<UsersTabProps> = ({
  currentUser,
  users,
  loading,
  search,
  onSearchChange,
  role,
  onRoleChange,
  status,
  onStatusChange,
  university,
  onUniversityChange,
  universities,
  page,
  totalPages,
  totalItems,
  onPageChange,
  onModerateUser,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#0B0B0C]/15">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#5E369C] font-bold block mb-1">
            Superadmin / Pengguna
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0C]">
            Manajemen Pengguna &amp; Akun
          </h1>
          <p className="text-xs text-[#0B0B0C]/65 mt-1">
            Daftar akun mahasiswa terdaftar, pemantauan role, dan pembekuan (suspend) pengguna bermasalah
          </p>
        </div>
        <span className="font-mono text-xs text-[#0B0B0C]/70 bg-white px-3 py-1.5 rounded-sm border border-[#0B0B0C]/20">
          Total: <strong className="text-[#0B0B0C]">{totalItems}</strong> akun
        </span>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <SearchLg className="w-4 h-4 absolute left-3.5 top-3 text-[#0B0B0C]/50" />
          <input
            type="text"
            placeholder="Cari nama pengguna atau email..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white rounded-sm border border-[#0B0B0C]/25 text-xs font-semibold text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C] transition-colors"
          />
        </div>

        <div className="w-56">
          <SearchableCombobox
            value={university}
            onChange={onUniversityChange}
            options={[
              ...universities.map((u) => ({ value: String(u.id), label: u.name })),
            ]}
            placeholder="Filter Kampus..."
            allowCustom={true}
          />
        </div>

        <div className="w-44">
          <CustomDropdown
            value={role}
            onChange={onRoleChange}
            options={[
              { value: 'all', label: 'Semua Role' },
              { value: 'student', label: 'Mahasiswa' },
              { value: 'seller', label: 'Penjual (Seller)' },
              { value: 'superadmin', label: 'Superadmin' },
            ]}
          />
        </div>

        <div className="w-44">
          <CustomDropdown
            value={status}
            onChange={onStatusChange}
            options={[
              { value: 'all', label: 'Semua Status' },
              { value: 'active', label: 'Aktif' },
              { value: 'suspended', label: 'Dibekukan (Suspended)' },
            ]}
          />
        </div>
      </div>

      {/* Tabel Pengguna */}
      <div className="bg-white rounded-sm border border-[#0B0B0C]/25 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center font-mono text-xs text-[#0B0B0C]/60">Memuat daftar pengguna...</div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center font-mono text-xs text-[#0B0B0C]/60">Tidak ada pengguna yang cocok.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0B0B0C] text-[#F4F4F0] font-mono text-[11px] uppercase tracking-wider border-b border-[#0B0B0C]">
                <tr>
                  <th className="p-3.5 pl-5">Nama &amp; Email</th>
                  <th className="p-3.5">Kampus</th>
                  <th className="p-3.5">Role</th>
                  <th className="p-3.5">Total Iklan</th>
                  <th className="p-3.5">Status Akun</th>
                  <th className="p-3.5 pr-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0B0B0C]/15">
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="hover:bg-[#F4F4F0]/70 transition-colors">
                      <td className="p-3.5 pl-5">
                        <p className="font-display font-bold text-[#0B0B0C]">{u.name}</p>
                        <p className="font-mono text-[11px] text-[#0B0B0C]/60">{u.email}</p>
                      </td>
                      <td className="p-3.5">
                        <span className="font-semibold text-[#0B0B0C]">
                          {u.profile?.university?.name || '-'}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="flex flex-wrap gap-1">
                          {u.roles?.map((r: any) => (
                            <span
                              key={r.id}
                              className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-xs border ${
                                r.name === 'superadmin'
                                  ? 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C]'
                                  : r.name === 'seller'
                                  ? 'bg-[#5E369C] text-[#FAF7FC] border-[#5E369C]'
                                  : 'bg-[#F4F4F0] text-[#0B0B0C]/75 border-[#0B0B0C]/20'
                              }`}
                            >
                              {r.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3.5 font-mono font-bold text-[#0B0B0C]">
                        {u.products_count ?? 0}
                      </td>
                      <td className="p-3.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          u.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {u.status === 'active' ? 'Aktif' : 'Dibekukan'}
                        </span>
                      </td>
                      <td className="p-3.5 pr-5 text-right whitespace-nowrap">
                        {isSelf ? (
                          <span className="text-[11px] text-[#8A7A9E] italic">Akun Anda</span>
                        ) : u.status === 'active' ? (
                          <button
                            type="button"
                            onClick={() => onModerateUser(u.id, 'suspend')}
                            className="px-2.5 py-1 text-[11px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1 inline-flex"
                            title="Bekukan Akun"
                          >
                            <SlashCircle01 className="w-3 h-3" /> Suspend
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onModerateUser(u.id, 'activate')}
                            className="px-2.5 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors flex items-center gap-1 inline-flex"
                            title="Aktifkan Akun"
                          >
                            <CheckCircle className="w-3 h-3" /> Aktifkan
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Pengguna */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-[#EAE2F2] flex items-center justify-between text-xs">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(Math.max(1, page - 1))}
            >
              <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Prev
            </Button>
            <span className="text-[#6E5D85]">Halaman {page} dari {totalPages}</span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            >
              Next <ChevronRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
