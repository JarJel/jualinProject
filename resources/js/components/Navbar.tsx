import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu01, XClose } from '@untitledui/icons';
import { Button } from './ui';
import { User } from '../types';
import api from '../api/client';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  user: User | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate, user, onLogout }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPath]);

  // Tutup dropdown jika klik di luar
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogoutClick = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Abaikan jika token expired
    } finally {
      api.clearToken();
      setDropdownOpen(false);
      onLogout();
      onNavigate('/');
    }
  };

  const isAdmin = Boolean(
    user?.roles?.some(r => r.name === 'superadmin' || r.name === 'admin')
  );

  const isSeller = !isAdmin && Boolean(
    user?.seller_account ||
    user?.sellerAccount ||
    user?.roles?.some(r => r.name === 'seller')
  );

  return (
    <header className="sticky top-0 z-40 bg-[#F4F4F0]/90 backdrop-blur-md border-b border-[#0B0B0C]/15 font-sans">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        {/* Logo Section */}
        <div className="flex items-center gap-6 sm:gap-8">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2.5 text-left focus:outline-none group cursor-pointer"
          >
            {/* Logo Image */}
            <img
              src="/images/logo-baru2.png"
              alt="Logo Jualin"
              className="h-12 sm:h-14 w-auto object-contain transition-transform group-hover:scale-105"
            />
            <span className="hidden sm:inline-block font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 border border-[#0B0B0C]/20 rounded-sm text-[#0B0B0C]/70">
              Campus Platform
            </span>
          </button>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#0B0B0C]/75">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className={`transition-colors py-1 hover:text-[#0B0B0C] cursor-pointer ${
                currentPath === '/'
                  ? 'text-[#0B0B0C] font-semibold border-b-2 border-[#0B0B0C]'
                  : 'text-[#0B0B0C]/75'
              }`}
            >
              Katalog
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/activation')}
              className={`transition-colors py-1 hover:text-[#0B0B0C] cursor-pointer ${
                currentPath === '/activation'
                  ? 'text-[#0B0B0C] font-semibold border-b-2 border-[#0B0B0C]'
                  : 'text-[#0B0B0C]/75'
              }`}
            >
              Aktivasi Seller
            </button>
            {currentPath === '/activation' && (
              <div className="flex items-center gap-6 animate-subnav-in overflow-hidden">
                {[
                  { id: 'keunggulan', label: 'Keunggulan' },
                  { id: 'cara-kerja', label: 'Cara Kerja' },
                  { id: 'harga', label: 'Harga' },
                ].map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.getElementById(item.id);
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        window.history.replaceState(null, '', `#${item.id}`);
                      }
                    }}
                    className="hover:text-[#0B0B0C] transition-colors py-1 hover:underline underline-offset-4"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            )}
          </nav>
        </div>

        {/* Right Section: Auth or User Profile */}
        <div className="flex items-center gap-3">
          {/* Quick CTA to Katalog if on activation */}
          {currentPath === '/activation' && (
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hidden sm:inline-block text-sm font-medium px-3 py-2 hover:underline underline-offset-4 text-[#0B0B0C] cursor-pointer"
            >
              Lihat Katalog
            </button>
          )}

          {user ? (
            /* User Avatar & Dropdown */
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-sm hover:bg-black/5 transition-colors focus:outline-none border border-[#0B0B0C]/20 bg-white cursor-pointer"
              >
                <div className="w-8 h-8 rounded-xs bg-[#0B0B0C] text-[#E1BEEF] flex items-center justify-center font-bold text-xs">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="hidden sm:block text-xs font-semibold text-[#0B0B0C] max-w-[120px] truncate">
                  {user.name}
                </span>
                <svg className="w-4 h-4 text-[#0B0B0C]/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-sm shadow-xl border border-[#0B0B0C]/20 py-2 z-50 animate-in fade-in duration-100">
                  <div className="px-4 py-2 border-b border-[#0B0B0C]/10">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-bold text-[#0B0B0C] truncate">{user.name}</p>
                      {isAdmin ? (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-xs bg-rose-100 text-rose-700 uppercase border border-rose-200">
                          Admin
                        </span>
                      ) : isSeller ? (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-xs bg-[#5E369C] text-[#FAF7FC] uppercase">
                          Seller
                        </span>
                      ) : (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-xs bg-gray-100 text-[#0B0B0C]/70 uppercase">
                          Pembeli
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-mono text-[#0B0B0C]/60 truncate">{user.email}</p>
                  </div>

                  {/* Menu Khusus Superadmin */}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onNavigate('/admin/dashboard');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-bold text-rose-700 bg-rose-50/70 hover:bg-rose-100 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      Dashboard Superadmin
                    </button>
                  )}

                  {isSeller ? (
                    /* Menu Utama Seller: Dashboard Seller */
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onNavigate('/seller/dashboard');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-bold text-[#5E369C] hover:bg-[#FAF7FC] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4 text-[#5E369C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                      Dashboard Seller
                    </button>
                  ) : (
                    /* Menu Pengguna Biasa: Halaman Profil */
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onNavigate('/profile');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#0B0B0C] hover:bg-[#FAF7FC] hover:text-[#5E369C] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4 text-[#5E369C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Halaman Profil
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      onNavigate('/history');
                    }}
                    className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#0B0B0C] hover:bg-[#FAF7FC] hover:text-[#5E369C] flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 text-[#5E369C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    History Pembelian
                  </button>

                  <div className="border-t border-[#0B0B0C]/10 my-1" />

                  <button
                    type="button"
                    onClick={handleLogoutClick}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-[#E11D48] hover:bg-[#FFF1F2] flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 text-[#E11D48]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Keluar (Logout)
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Guest Buttons: Masuk & Mulai Jualan / Daftar */
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('/login')}
                className="text-xs sm:text-sm font-semibold px-3 py-2 text-[#0B0B0C] hover:underline underline-offset-4 cursor-pointer"
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => onNavigate(currentPath === '/activation' ? '/seller/payment' : '/register')}
                className="text-xs sm:text-sm font-semibold bg-[#0B0B0C] text-[#E1BEEF] px-4 py-2 rounded-sm hover:bg-[#5E369C] hover:text-white border border-[#0B0B0C] transition-colors cursor-pointer"
              >
                {currentPath === '/activation' ? 'Mulai Jualan' : 'Daftar Akun'}
              </button>
            </div>
          )}

          {/* Mobile Burger Bar Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-sm border border-[#0B0B0C]/25 bg-white text-[#0B0B0C] hover:border-[#0B0B0C] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
          >
            {mobileMenuOpen ? <XClose className="w-5 h-5" /> : <Menu01 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Smooth Mobile Burger Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="md:hidden overflow-hidden border-t border-[#0B0B0C]/15 bg-[#F4F4F0]"
          >
            <div className="px-5 py-4 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('/');
                }}
                className={`w-full text-left px-3 py-2.5 rounded-sm font-mono text-xs font-bold uppercase transition-colors cursor-pointer ${
                  currentPath === '/'
                    ? 'bg-[#0B0B0C] text-[#E1BEEF]'
                    : 'text-[#0B0B0C]/80 hover:bg-white'
                }`}
              >
                Katalog
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('/activation');
                }}
                className={`w-full text-left px-3 py-2.5 rounded-sm font-mono text-xs font-bold uppercase transition-colors cursor-pointer ${
                  currentPath === '/activation'
                    ? 'bg-[#0B0B0C] text-[#E1BEEF]'
                    : 'text-[#0B0B0C]/80 hover:bg-white'
                }`}
              >
                Aktivasi Seller
              </button>

              {currentPath === '/activation' && (
                <div className="pt-2 mt-2 border-t border-[#0B0B0C]/15 space-y-1">
                  <p className="px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#0B0B0C]/50 font-bold">
                    Navigasi Halaman
                  </p>
                  {[
                    { id: 'keunggulan', label: 'Keunggulan' },
                    { id: 'cara-kerja', label: 'Cara Kerja' },
                    { id: 'harga', label: 'Harga' },
                  ].map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setMobileMenuOpen(false);
                        setTimeout(() => {
                          const el = document.getElementById(item.id);
                          if (el) {
                            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            window.history.replaceState(null, '', `#${item.id}`);
                          }
                        }, 150);
                      }}
                      className="block px-3 py-2 rounded-sm text-xs font-medium text-[#0B0B0C]/80 hover:bg-white hover:text-[#0B0B0C] transition-colors"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
