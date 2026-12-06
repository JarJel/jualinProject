import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Navbar } from './components/Navbar';
import { Snackbar, Footer } from './components/ui';
import { Home } from './pages/Home';
import { User } from './types';
import api from './api/client';

const Login = lazy(() => import('./pages/Login').then((m) => ({ default: m.Login })));
const Register = lazy(() => import('./pages/Register').then((m) => ({ default: m.Register })));
const VerificationStatus = lazy(() =>
  import('./pages/VerificationStatus').then((m) => ({ default: m.VerificationStatus }))
);
const Profile = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })));
const PurchaseHistory = lazy(() =>
  import('./pages/PurchaseHistory').then((m) => ({ default: m.PurchaseHistory }))
);
const SellerLanding = lazy(() =>
  import('./pages/SellerLanding').then((m) => ({ default: m.SellerLanding }))
);
const SellerPayment = lazy(() =>
  import('./pages/SellerPayment').then((m) => ({ default: m.SellerPayment }))
);
const SellerDashboard = lazy(() =>
  import('./pages/SellerDashboard').then((m) => ({ default: m.SellerDashboard }))
);
const CreateProductPage = lazy(() =>
  import('./pages/seller/CreateProductPage').then((m) => ({ default: m.CreateProductPage }))
);
const EditProductPage = lazy(() =>
  import('./pages/seller/EditProductPage').then((m) => ({ default: m.EditProductPage }))
);
const SuperadminDashboard = lazy(() =>
  import('./pages/SuperadminDashboard').then((m) => ({ default: m.SuperadminDashboard }))
);
const ForgotPassword = lazy(() =>
  import('./pages/ForgotPassword').then((m) => ({ default: m.ForgotPassword }))
);
const OtpVerification = lazy(() =>
  import('./pages/OtpVerification').then((m) => ({ default: m.OtpVerification }))
);
const TermsPage = lazy(() => import('./pages/TermsPage').then((m) => ({ default: m.TermsPage })));
const CodGuidePage = lazy(() =>
  import('./pages/CodGuidePage').then((m) => ({ default: m.CodGuidePage }))
);
const FeedbackPage = lazy(() =>
  import('./pages/FeedbackPage').then((m) => ({ default: m.FeedbackPage }))
);
const SellerStorefrontPage = lazy(() =>
  import('./pages/SellerStorefrontPage').then((m) => ({ default: m.SellerStorefrontPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const GeoLandingPage = lazy(() =>
  import('./pages/GeoLandingPage').then((m) => ({ default: m.GeoLandingPage }))
);

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(window.location.pathname || '/');
  // Inisialisasi awal user dari localStorage agar tidak flash/hilang saat refresh
  const [currentUser, setCurrentUser] = useState<User | null>(() => api.getUser());
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(() => Boolean(api.getToken()));
  const [globalSnackbar, setGlobalSnackbar] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem('global_snackbar');
    if (raw) {
      sessionStorage.removeItem('global_snackbar');
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.text) {
          setGlobalSnackbar(parsed);
        }
      } catch {
        // Abaikan jika format tidak valid
      }
    }
  }, [currentPath]);

  useEffect(() => {
    if (!globalSnackbar) return;
    const timer = setTimeout(() => setGlobalSnackbar(null), 4500);
    return () => clearTimeout(timer);
  }, [globalSnackbar]);

  // Ambil data profil user terbaru dari API jika token tersimpan di localStorage
  const checkAuth = async () => {
    const token = api.getToken();
    if (!token) {
      setCurrentUser(null);
      api.setUser(null);
      return;
    }

    try {
      const res = await api.get<{ user: User }>('/user/profile');
      if (res && res.user) {
        setCurrentUser(res.user);
        api.setUser(res.user);
      }
    } catch (err: any) {
      console.error('Check auth error:', err);
      // Hanya bersihkan auth jika server mengembalikan HTTP 401 Unauthorized secara eksplisit
      if (err?.status === 401) {
        api.clearToken();
        setCurrentUser(null);
      }
      // Jika error network atau HTTP 500 lainnya, pertahankan state user dari cache lokal agar icon profile tidak hilang
    } finally {
      setIsAuthChecking(false);
    }
  };

  const handleUserUpdate = (user: User | null) => {
    setCurrentUser(user);
    api.setUser(user);
  };

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Abaikan jika token expired
    } finally {
      api.clearToken();
      handleUserUpdate(null);
      navigate('/');
    }
  };

  useEffect(() => {
    checkAuth();
    api.post('/track-visit', {}).catch(() => {});

    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Periksa status login saat navigasi berganti
    if (path === '/' || path === '/profile' || path === '/history') {
      checkAuth();
    }
  };

  const hasRole = (roleName: string) =>
    Boolean(currentUser?.roles?.some((r) => r.name === roleName));

  const renderAccessDenied = () => (
    <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center">
        <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-red-50 border border-red-100 flex items-center justify-center">
          <span className="text-2xl font-bold text-red-600">403</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-2">Akses Ditolak</h1>
        <p className="text-sm text-gray-600 mb-6 leading-relaxed">
          Maaf, Anda tidak memiliki izin untuk mengakses halaman Dashboard Superadmin.
          Halaman ini hanya tersedia untuk administrator yang berwenang.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-4 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition-colors cursor-pointer"
          >
            Kembali ke Beranda
          </button>
          {!currentUser && (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Masuk
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    const cleanPath = currentPath.split('?')[0];
    if (cleanPath === '/toko' || cleanPath.startsWith('/toko/')) {
      return <SellerStorefrontPage onNavigate={navigate} />;
    }
    if (cleanPath.startsWith('/produk/')) {
      return <ProductDetailPage onNavigate={navigate} />;
    }
    if (cleanPath.startsWith('/kampus/') || cleanPath.startsWith('/area/')) {
      return <GeoLandingPage onNavigate={navigate} />;
    }

    const protectedAuthRoutes = ['/profile', '/history', '/verification', '/seller/payment'];
    const sellerRoutes = ['/seller/dashboard', '/seller/products/create', '/seller/products/edit'];

    if (
      isAuthChecking &&
      (cleanPath === '/admin/dashboard' ||
        protectedAuthRoutes.includes(cleanPath) ||
        sellerRoutes.includes(cleanPath))
    ) {
      return (
        <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
        </div>
      );
    }

    if (cleanPath === '/admin/dashboard') {
      if (!currentUser || !hasRole('superadmin')) {
        return renderAccessDenied();
      }
    }

    if (protectedAuthRoutes.includes(cleanPath) && !currentUser) {
      return (
        <Login
          onNavigate={navigate}
          onLoginSuccess={(user) => handleUserUpdate(user)}
        />
      );
    }

    if (sellerRoutes.includes(cleanPath)) {
      if (!currentUser) {
        return (
          <Login
            onNavigate={navigate}
            onLoginSuccess={(user) => handleUserUpdate(user)}
          />
        );
      }
      if (!hasRole('seller') && !hasRole('superadmin')) {
        return <SellerLanding onNavigate={navigate} onActivated={(u) => handleUserUpdate(u)} />;
      }
    }

    switch (cleanPath) {
      case '/login':
        return (
          <Login
            onNavigate={navigate}
            onLoginSuccess={(user) => handleUserUpdate(user)}
          />
        );
      case '/register':
        return <Register onNavigate={navigate} onRegisterSuccess={(u) => handleUserUpdate(u)} />;
      case '/verify-otp':
        return <OtpVerification onNavigate={navigate} onVerified={(u) => handleUserUpdate(u)} />;
      case '/forgot-password':
        return <ForgotPassword onNavigate={navigate} />;
      case '/profile':
        return (
          <Profile
            onNavigate={navigate}
            user={currentUser}
            onUserUpdated={(updated) => handleUserUpdate(updated)}
          />
        );
      case '/history':
        return <PurchaseHistory onNavigate={navigate} />;
      case '/verification':
        return <VerificationStatus onNavigate={navigate} />;
      case '/syarat-ketentuan':
        return <TermsPage onNavigate={navigate} />;
      case '/panduan-cod':
        return <CodGuidePage onNavigate={navigate} />;
      case '/feedback':
        return <FeedbackPage onNavigate={navigate} />;
      case '/activation':
        return <SellerLanding onNavigate={navigate} onActivated={(u) => handleUserUpdate(u)} />;
      case '/seller/payment':
        return <SellerPayment onNavigate={navigate} />;
      case '/seller/products/create':
        return <CreateProductPage onNavigate={navigate} />;
      case '/seller/products/edit':
        return <EditProductPage onNavigate={navigate} />;
      case '/seller/dashboard':
        return (
          <SellerDashboard
            onNavigate={navigate}
            user={currentUser}
            onUserUpdated={(updated) => handleUserUpdate(updated)}
            onLogout={handleLogout}
          />
        );
      case '/admin/dashboard':
        return (
          <SuperadminDashboard
            onNavigate={navigate}
            user={currentUser}
            onLogout={handleLogout}
          />
        );
      default:
        return <Home onNavigate={navigate} />;
    }
  };

  const isSellerDashboard = currentPath.startsWith('/seller/dashboard');
  const isAdminDashboard = currentPath.startsWith('/admin/dashboard');
  const isDashboardView = isSellerDashboard || isAdminDashboard;

  return (
    <div className="min-h-screen bg-[#FAF7FC] text-[#1F1235] flex flex-col font-sans">
      {!isDashboardView && (
        <Navbar
          currentPath={currentPath}
          onNavigate={navigate}
          user={currentUser}
          onLogout={() => handleUserUpdate(null)}
        />
      )}
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center bg-[#F4F4F0]">
              <div className="w-8 h-8 border-2 border-[#0B0B0C] border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          {renderContent()}
        </Suspense>
      </main>
      <Snackbar message={globalSnackbar} onClose={() => setGlobalSnackbar(null)} />
      {!isDashboardView && <Footer onNavigate={navigate} />}
    </div>
  );
}
