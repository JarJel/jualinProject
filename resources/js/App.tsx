import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Snackbar, Footer } from './components/ui';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { VerificationStatus } from './pages/VerificationStatus';
import { Profile } from './pages/Profile';
import { PurchaseHistory } from './pages/PurchaseHistory';
import { SellerLanding } from './pages/SellerLanding';
import { SellerPayment } from './pages/SellerPayment';
import { SellerDashboard } from './pages/SellerDashboard';
import { CreateProductPage } from './pages/seller/CreateProductPage';
import { SuperadminDashboard } from './pages/SuperadminDashboard';
import { ForgotPassword } from './pages/ForgotPassword';
import { OtpVerification } from './pages/OtpVerification';
import { TermsPage } from './pages/TermsPage';
import { CodGuidePage } from './pages/CodGuidePage';
import { FeedbackPage } from './pages/FeedbackPage';
import { User } from './types';
import api from './api/client';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(window.location.pathname || '/');
  // Inisialisasi awal user dari localStorage agar tidak flash/hilang saat refresh
  const [currentUser, setCurrentUser] = useState<User | null>(() => api.getUser());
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
    }
  };

  const handleUserUpdate = (user: User | null) => {
    setCurrentUser(user);
    api.setUser(user);
  };

  useEffect(() => {
    checkAuth();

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

  const renderContent = () => {
    const cleanPath = currentPath.split('?')[0];
    switch (cleanPath) {
      case '/login':
        return (
          <Login
            onNavigate={navigate}
            onLoginSuccess={(user) => handleUserUpdate(user)}
          />
        );
      case '/register':
        return <Register onNavigate={navigate} />;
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
        return <SellerLanding onNavigate={navigate} />;
      case '/seller/payment':
        return <SellerPayment onNavigate={navigate} />;
      case '/seller/products/create':
        return <CreateProductPage onNavigate={navigate} />;
      case '/seller/dashboard':
        return (
          <SellerDashboard
            onNavigate={navigate}
            user={currentUser}
            onUserUpdated={(updated) => handleUserUpdate(updated)}
          />
        );
      case '/admin/dashboard':
        return (
          <SuperadminDashboard
            onNavigate={navigate}
            user={currentUser}
            onLogout={() => handleUserUpdate(null)}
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
        {renderContent()}
      </main>
      <Snackbar message={globalSnackbar} onClose={() => setGlobalSnackbar(null)} />
      {!isDashboardView && <Footer onNavigate={navigate} />}
    </div>
  );
}
