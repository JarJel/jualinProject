import React, { useState, useEffect } from 'react';
import { 
  BarChart01, 
  Package, 
  Users01, 
  ShieldTick, 
  ArrowLeft, 
  LogOut01,
  Flag01,
  CreditCard01
} from '@untitledui/icons';
import api from '../api/client';
import { User } from '../types';
import { ConfirmModal } from '../components/ui';

import { AnalyticsTab, AnalyticsData } from './admin/AnalyticsTab';
import { ListingsTab } from './admin/ListingsTab';
import { UsersTab } from './admin/UsersTab';
import { ReportsTab } from './admin/ReportsTab';
import { SellerVerificationTab } from './admin/SellerVerificationTab';
import { AdminPlansTab } from './admin/AdminPlansTab';
import { AdminFeedbackTab } from './admin/AdminFeedbackTab';
import { DashboardSidebar } from '../layouts/DashboardSidebar';

interface SuperadminDashboardProps {
  onNavigate: (path: string) => void;
  user: User | null;
  onLogout: () => void;
}

type AdminTab = 'analytics' | 'listings' | 'users' | 'reports' | 'seller-verification' | 'plans' | 'feedbacks';

const VALID_TABS: AdminTab[] = ['analytics', 'listings', 'users', 'reports', 'seller-verification', 'plans', 'feedbacks'];

export const SuperadminDashboard: React.FC<SuperadminDashboardProps> = ({ onNavigate, user, onLogout }) => {
  // Sync tab dengan URL query parameter (?tab=...) agar tetap persisten saat di-refresh
  const [activeTab, setActiveTabState] = useState<AdminTab>(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab') as AdminTab;
    if (tabParam && VALID_TABS.includes(tabParam)) {
      return tabParam;
    }
    return 'analytics';
  });

  const setActiveTab = (tab: AdminTab) => {
    setActiveTabState(tab);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    window.history.replaceState({}, '', url.toString());
  };

  // Listen back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab') as AdminTab;
      if (tabParam && VALID_TABS.includes(tabParam)) {
        setActiveTabState(tabParam);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // 1. Analytics State
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState<boolean>(true);

  // 2. Listings Moderation State
  const [listings, setListings] = useState<any[]>([]);
  const [loadingListings, setLoadingListings] = useState<boolean>(false);
  const [listingSearch, setListingSearch] = useState<string>('');
  const [listingStatus, setListingStatus] = useState<string>('all');
  const [listingType, setListingType] = useState<string>('all');
  const [listingPage, setListingPage] = useState<number>(1);
  const [listingTotalPages, setListingTotalPages] = useState<number>(1);
  const [listingTotalItems, setListingTotalItems] = useState<number>(0);

  // 3. Users Management State
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(false);
  const [userSearch, setUserSearch] = useState<string>('');
  const [userRole, setUserRole] = useState<string>('all');
  const [userStatus, setUserStatus] = useState<string>('all');
  const [userUniversity, setUserUniversity] = useState<string>('');
  const [universities, setUniversities] = useState<any[]>([]);
  const [userPage, setUserPage] = useState<number>(1);
  const [userTotalPages, setUserTotalPages] = useState<number>(1);
  const [userTotalItems, setUserTotalItems] = useState<number>(0);

  // 4. Reports Management State
  const [reportsList, setReportsList] = useState<any[]>([]);
  const [loadingReports, setLoadingReports] = useState<boolean>(false);
  const [reportStatusFilter, setReportStatusFilter] = useState<string>('all');
  const [reportPage, setReportPage] = useState<number>(1);
  const [reportTotalPages, setReportTotalPages] = useState<number>(1);
  const [reportTotalItems, setReportTotalItems] = useState<number>(0);

  // 5. Seller Activations State
  const [activationsList, setActivationsList] = useState<any[]>([]);
  const [loadingActivations, setLoadingActivations] = useState<boolean>(false);
  const [activationStatusFilter, setActivationStatusFilter] = useState<string>('all');
  const [activationSearch, setActivationSearch] = useState<string>('');
  const [activationPage, setActivationPage] = useState<number>(1);
  const [activationTotalPages, setActivationTotalPages] = useState<number>(1);
  const [activationTotalItems, setActivationTotalItems] = useState<number>(0);
  const [selectedProofUrl, setSelectedProofUrl] = useState<string | null>(null);
  const [rejectionModalId, setRejectionModalId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);

  // Global Action Message State
  const [actionMsg, setActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Confirm Modal State
  const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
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

  // API Call: Analytics
  const fetchAnalytics = async () => {
    try {
      setLoadingAnalytics(true);
      const res = await api.get<AnalyticsData>('/admin/analytics');
      if (res) setAnalytics(res);
    } catch (err: any) {
      console.error('Fetch analytics error:', err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  // API Call: Listings
  const fetchListings = async () => {
    try {
      setLoadingListings(true);
      const params: any = {
        page: listingPage,
        per_page: 10,
        status: listingStatus,
      };
      if (listingSearch) params.q = listingSearch;
      if (listingType !== 'all') params.listing_type = listingType;

      const res = await api.get<any>('/admin/listings', { params });
      if (res) {
        setListings(res.data || []);
        setListingTotalPages(res.last_page || 1);
        setListingTotalItems(res.total || 0);
      }
    } catch (err: any) {
      console.error('Fetch listings error:', err);
    } finally {
      setLoadingListings(false);
    }
  };

  // API Call: Users
  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const params: any = {
        page: userPage,
        per_page: 10,
        role: userRole,
        status: userStatus,
      };
      if (userSearch) params.q = userSearch;
      if (userUniversity) params.university_id = userUniversity;

      const res = await api.get<any>('/admin/users', { params });
      if (res) {
        setUsersList(res.data || []);
        setUserTotalPages(res.last_page || 1);
        setUserTotalItems(res.total || 0);
      }
    } catch (err: any) {
      console.error('Fetch users error:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  // API Call: Reports
  const fetchReports = async () => {
    try {
      setLoadingReports(true);
      const params: any = {
        page: reportPage,
        per_page: 10,
        status: reportStatusFilter,
      };

      const res = await api.get<any>('/admin/reports', { params });
      if (res) {
        setReportsList(res.data || []);
        setReportTotalPages(res.last_page || 1);
        setReportTotalItems(res.total || 0);
      }
    } catch (err: any) {
      console.error('Fetch reports error:', err);
    } finally {
      setLoadingReports(false);
    }
  };

  // API Call: Activations
  const fetchActivations = async () => {
    try {
      setLoadingActivations(true);
      const params: any = {
        page: activationPage,
        per_page: 10,
        status: activationStatusFilter,
      };
      if (activationSearch) params.q = activationSearch;

      const res = await api.get<any>('/admin/seller-activations', { params });
      if (res) {
        setActivationsList(res.data || []);
        setActivationTotalPages(res.last_page || 1);
        setActivationTotalItems(res.total || 0);
      }
    } catch (err: any) {
      console.error('Fetch activations error:', err);
    } finally {
      setLoadingActivations(false);
    }
  };

  // Fetch Universities untuk filter
  useEffect(() => {
    const fetchUnis = async () => {
      try {
        const res = await api.get<any>('/universities');
        if (res?.universities) setUniversities(res.universities);
      } catch {
        // Abaikan
      }
    };
    fetchUnis();
  }, []);

  // Effects per tab
  const [pendingActivationsCount, setPendingActivationsCount] = useState<number>(0);
  const [unreadFeedbackCount, setUnreadFeedbackCount] = useState<number>(0);

  useEffect(() => {
    if (activeTab === 'analytics') fetchAnalytics();
    api
      .get<{ total?: number }>('/admin/seller-activations?status=pending&per_page=1')
      .then((res) => {
        if (typeof res?.total === 'number') {
          setPendingActivationsCount(res.total);
        }
      })
      .catch(() => {});
    api
      .get<{ unread_count?: number }>('/admin/feedbacks?status=unread')
      .then((res) => {
        if (typeof res?.unread_count === 'number') {
          setUnreadFeedbackCount(res.unread_count);
        }
      })
      .catch(() => {});
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'listings') fetchListings();
  }, [listingSearch, listingStatus, listingType, listingPage, activeTab]);

  useEffect(() => {
    if (activeTab === 'users') fetchUsers();
  }, [userSearch, userRole, userStatus, userUniversity, userPage, activeTab]);

  useEffect(() => {
    if (activeTab === 'reports') fetchReports();
  }, [reportStatusFilter, reportPage, activeTab]);

  useEffect(() => {
    if (activeTab === 'seller-verification') fetchActivations();
  }, [activationStatusFilter, activationSearch, activationPage, activeTab]);

  // Handlers
  const handleModerateListing = (id: number, action: 'suspend' | 'restore' | 'delete') => {
    const title =
      action === 'suspend'
        ? 'Takedown Iklan?'
        : action === 'restore'
        ? 'Pulihkan Iklan?'
        : 'Hapus Iklan Permanen?';
    const message =
      action === 'suspend'
        ? 'Takedown (tangguhkan) iklan ini dari katalog publik?'
        : action === 'restore'
        ? 'Pulihkan iklan ini ke status aktif agar tampil kembali di katalog?'
        : 'Hapus iklan ini secara permanen? Tindakan ini tidak dapat dibatalkan.';

    setConfirmDialog({
      isOpen: true,
      title,
      message,
      confirmLabel: action === 'restore' ? 'Ya, Pulihkan' : action === 'suspend' ? 'Ya, Takedown' : 'Ya, Hapus',
      variant: action === 'restore' ? 'primary' : 'danger',
      onConfirm: async () => {
        try {
          setConfirmLoading(true);
          const res = await api.post<any>(`/admin/listings/${id}/moderate`, { action });
          setActionMsg({ type: 'success', text: res.message || 'Status iklan berhasil diperbarui.' });
          fetchListings();
          if (analytics) fetchAnalytics();
          setTimeout(() => setActionMsg(null), 3000);
        } catch (err: any) {
          setActionMsg({ type: 'error', text: err?.data?.message || 'Gagal memproses moderasi iklan.' });
        } finally {
          setConfirmLoading(false);
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const handleModerateUser = (id: number, action: 'suspend' | 'activate') => {
    const title = action === 'suspend' ? 'Bekukan Akun Pengguna?' : 'Aktifkan Kembali Akun?';
    const message =
      action === 'suspend'
        ? 'Bekukan (suspend) akun pengguna ini? Seluruh token login aktif akan dicabut.'
        : 'Aktifkan kembali akun pengguna ini agar dapat menggunakan platform?';

    setConfirmDialog({
      isOpen: true,
      title,
      message,
      confirmLabel: action === 'suspend' ? 'Ya, Bekukan' : 'Ya, Aktifkan',
      variant: action === 'suspend' ? 'danger' : 'primary',
      onConfirm: async () => {
        try {
          setConfirmLoading(true);
          const res = await api.post<any>(`/admin/users/${id}/moderate`, { action });
          setActionMsg({ type: 'success', text: res.message || 'Status pengguna berhasil diperbarui.' });
          fetchUsers();
          if (analytics) fetchAnalytics();
          setTimeout(() => setActionMsg(null), 3000);
        } catch (err: any) {
          setActionMsg({ type: 'error', text: err?.data?.message || 'Gagal mengubah status pengguna.' });
        } finally {
          setConfirmLoading(false);
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const handleResolveReport = (
    reportId: number,
    action: 'takedown_and_resolve' | 'suspend_seller' | 'dismiss'
  ) => {
    const title =
      action === 'takedown_and_resolve'
        ? 'Takedown Iklan & Selesaikan Laporan?'
        : action === 'suspend_seller'
        ? 'Takedown Iklan & Bekukan Seller?'
        : 'Abaikan Laporan Ini?';
    const message =
      action === 'takedown_and_resolve'
        ? 'Takedown iklan yang dilaporkan dan tandai laporan selesai?'
        : action === 'suspend_seller'
        ? 'Takedown iklan DAN bekukan akun penjual tersebut secara permanen?'
        : 'Tolak / abaikan laporan ini (iklan dianggap tidak melanggar)?';

    setConfirmDialog({
      isOpen: true,
      title,
      message,
      confirmLabel: action === 'dismiss' ? 'Ya, Abaikan' : 'Ya, Eksekusi',
      variant: action === 'dismiss' ? 'warning' : 'danger',
      onConfirm: async () => {
        try {
          setConfirmLoading(true);
          const res = await api.post<any>(`/admin/reports/${reportId}/resolve`, { action });
          setActionMsg({ type: 'success', text: res.message || 'Laporan berhasil ditindaklanjuti.' });
          fetchReports();
          if (analytics) fetchAnalytics();
          setTimeout(() => setActionMsg(null), 3000);
        } catch (err: any) {
          setActionMsg({ type: 'error', text: err?.data?.message || 'Gagal memproses laporan.' });
        } finally {
          setConfirmLoading(false);
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const handleReviewActivation = (id: number, action: 'approve' | 'reject') => {
    const executeReview = async () => {
      try {
        setSubmittingReview(true);
        setConfirmLoading(true);
        const payload: any = { action };
        if (action === 'reject') {
          payload.rejection_reason = rejectionReason || 'Bukti transfer tidak valid atau tidak terbaca.';
        }

        const res = await api.post<any>(`/admin/seller-activations/${id}/review`, payload);
        setActionMsg({ type: 'success', text: res.message || 'Status aktivasi berhasil diperbarui.' });
        setRejectionModalId(null);
        setRejectionReason('');
        fetchActivations();
        if (analytics) fetchAnalytics();
        setTimeout(() => setActionMsg(null), 3000);
      } catch (err: any) {
        setActionMsg({ type: 'error', text: err?.data?.message || 'Gagal memproses review aktivasi.' });
      } finally {
        setSubmittingReview(false);
        setConfirmLoading(false);
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
      }
    };

    if (action === 'approve') {
      setConfirmDialog({
        isOpen: true,
        title: 'Setujui Aktivasi Seller?',
        message: 'Verifikasi dan setujui pembayaran aktivasi ini? Pengguna akan otomatis di-upgrade menjadi Seller Aktif.',
        confirmLabel: 'Ya, Setujui',
        variant: 'primary',
        onConfirm: executeReview,
      });
      return;
    }

    executeReview();
  };

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#0B0B0C] flex flex-col md:flex-row font-sans selection:bg-[#5E369C] selection:text-[#FAF7FC]">
      {/* 1. SIDEBAR ADMINISTRATOR */}
      <DashboardSidebar
        badgeLabel="Superadmin"
        userName={user?.name || 'Administrator'}
        userSubtitle={user?.email}
        avatar={<ShieldTick className="w-4 h-4 text-emerald-600 shrink-0" />}
        navItems={[
          { id: 'analytics', label: 'Platform Analytics', icon: BarChart01 },
          { id: 'listings', label: 'Moderasi Produk / Jasa', icon: Package },
          { id: 'users', label: 'Manajemen Pengguna', icon: Users01 },
          { id: 'seller-verification', label: 'Verifikasi Seller (QRIS)', icon: CreditCard01, badge: pendingActivationsCount },
          { id: 'plans', label: 'Kelola Paket', icon: CreditCard01 },
          { id: 'reports', label: 'Laporan Komunitas', icon: Flag01 },
          { id: 'feedbacks', label: 'Feedback & Saran', icon: Flag01, badge: unreadFeedbackCount },
        ]}
        activeTab={activeTab}
        onTabChange={(tabId) => setActiveTab(tabId as AdminTab)}
        backLabel="Katalog Publik"
        onBack={() => onNavigate('/')}
        logoutLabel="Keluar Admin"
        onLogout={onLogout}
      />

      {/* 2. MAIN WORKSPACE */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-10 space-y-8">
          {/* Action Notification Toast */}
          {actionMsg && (
            <div className={`p-4 rounded-xl text-xs font-semibold border ${
              actionMsg.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}>
              {actionMsg.text}
            </div>
          )}

          {/* TAB 1: ANALYTICS */}
          {activeTab === 'analytics' && (
            <AnalyticsTab
              analytics={analytics}
              loading={loadingAnalytics}
              onRefresh={fetchAnalytics}
            />
          )}

          {/* TAB 2: LISTINGS MODERATION */}
          {activeTab === 'listings' && (
            <ListingsTab
              listings={listings}
              loading={loadingListings}
              search={listingSearch}
              onSearchChange={(val) => { setListingSearch(val); setListingPage(1); }}
              status={listingStatus}
              onStatusChange={(val) => { setListingStatus(val); setListingPage(1); }}
              type={listingType}
              onTypeChange={(val) => { setListingType(val); setListingPage(1); }}
              page={listingPage}
              totalPages={listingTotalPages}
              totalItems={listingTotalItems}
              onPageChange={setListingPage}
              onModerate={handleModerateListing}
            />
          )}

          {/* TAB 3: USER MANAGEMENT */}
          {activeTab === 'users' && (
            <UsersTab
              currentUser={user}
              users={usersList}
              loading={loadingUsers}
              search={userSearch}
              onSearchChange={(val) => { setUserSearch(val); setUserPage(1); }}
              role={userRole}
              onRoleChange={(val) => { setUserRole(val); setUserPage(1); }}
              status={userStatus}
              onStatusChange={(val) => { setUserStatus(val); setUserPage(1); }}
              university={userUniversity}
              onUniversityChange={(val) => { setUserUniversity(val); setUserPage(1); }}
              universities={universities}
              page={userPage}
              totalPages={userTotalPages}
              totalItems={userTotalItems}
              onPageChange={setUserPage}
              onModerateUser={handleModerateUser}
            />
          )}

          {/* TAB 4: REPORTS */}
          {activeTab === 'reports' && (
            <ReportsTab
              reports={reportsList}
              loading={loadingReports}
              statusFilter={reportStatusFilter}
              onStatusFilterChange={(val) => { setReportStatusFilter(val); setReportPage(1); }}
              page={reportPage}
              totalPages={reportTotalPages}
              totalItems={reportTotalItems}
              onPageChange={setReportPage}
              onResolveReport={handleResolveReport}
            />
          )}

          {/* TAB 6: KELOLA PAKET */}
          {activeTab === 'plans' && <AdminPlansTab />}

          {/* TAB 7: FEEDBACK & SARAN ANONIM */}
          {activeTab === 'feedbacks' && (
            <AdminFeedbackTab onUnreadCountChange={setUnreadFeedbackCount} />
          )}

          {/* TAB 5: SELLER VERIFICATION */}
          {activeTab === 'seller-verification' && (
            <SellerVerificationTab
              activations={activationsList}
              loading={loadingActivations}
              search={activationSearch}
              onSearchChange={(val) => { setActivationSearch(val); setActivationPage(1); }}
              statusFilter={activationStatusFilter}
              onStatusFilterChange={(val) => { setActivationStatusFilter(val); setActivationPage(1); }}
              page={activationPage}
              totalPages={activationTotalPages}
              totalItems={activationTotalItems}
              onPageChange={setActivationPage}
              onReview={handleReviewActivation}
              submittingReview={submittingReview}
              selectedProofUrl={selectedProofUrl}
              onSelectProofUrl={setSelectedProofUrl}
              rejectionModalId={rejectionModalId}
              onOpenRejectionModal={setRejectionModalId}
              rejectionReason={rejectionReason}
              onRejectionReasonChange={setRejectionReason}
            />
          )}
        </div>
      </main>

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

export default SuperadminDashboard;
