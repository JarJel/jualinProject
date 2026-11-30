import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, LogOut01, Menu01, XClose } from '@untitledui/icons';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  dividerBefore?: boolean;
  badge?: number;
}

export interface DashboardSidebarProps {
  badgeLabel: string;
  userName: string;
  userSubtitle?: string;
  avatar?: React.ReactNode;
  navItems: SidebarNavItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  backLabel: string;
  onBack: () => void;
  logoutLabel: string;
  onLogout: () => void;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  badgeLabel,
  userName,
  userSubtitle,
  avatar,
  navItems,
  activeTab,
  onTabChange,
  backLabel,
  onBack,
  logoutLabel,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (isMobile = false) => (
    <>
      <div>
        {/* Header Brand */}
        <div className="p-5 border-b border-[#0B0B0C]/15 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/logo-baru.png"
              alt="Logo Jualin"
              className="h-12 w-auto object-contain"
            />
            <span className="font-mono text-[10px] font-bold bg-[#0B0B0C] text-[#E1BEEF] px-2 py-0.5 rounded-sm tracking-wider uppercase">
              {badgeLabel}
            </span>
          </div>
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-sm border border-[#0B0B0C]/20 text-[#0B0B0C] hover:bg-[#F4F4F0] cursor-pointer"
              aria-label="Tutup menu"
            >
              <XClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* User Profile Card */}
        <div className="p-3.5 mx-4 my-4 rounded-sm bg-[#F4F4F0] border border-[#0B0B0C]/20 flex items-center gap-3">
          {avatar}
          <div className="min-w-0">
            <p className="font-display text-xs font-bold text-[#0B0B0C] truncate">{userName}</p>
            {userSubtitle && (
              <p className="font-mono text-[10px] text-[#0B0B0C]/60 truncate">{userSubtitle}</p>
            )}
          </div>
        </div>

        {/* Navigasi Tab */}
        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <React.Fragment key={item.id}>
                {item.dividerBefore && <div className="pt-2 my-2 border-t border-[#0B0B0C]/15" />}
                <button
                  type="button"
                  onClick={() => {
                    onTabChange(item.id);
                    if (isMobile) setMobileOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-sm font-mono text-xs font-bold transition-all flex items-center gap-3 cursor-pointer border ${
                    isActive
                      ? 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C] shadow-[3px_3px_0px_0px_#5E369C]'
                      : 'bg-white text-[#0B0B0C]/75 border-transparent hover:border-[#0B0B0C]/20 hover:bg-[#F4F4F0] hover:text-[#0B0B0C]'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#E1BEEF]' : 'text-[#0B0B0C]/60'}`} />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-auto px-1.5 py-0.5 text-[10px] leading-none font-mono font-bold rounded-xs bg-[#E11D48] text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* Footer Sidebar */}
      <div className="p-4 border-t border-[#0B0B0C]/15 space-y-1.5">
        <button
          type="button"
          onClick={() => {
            if (isMobile) setMobileOpen(false);
            onBack();
          }}
          className="w-full text-left px-3.5 py-2.5 rounded-sm font-mono text-xs font-semibold text-[#0B0B0C]/75 hover:bg-[#F4F4F0] hover:text-[#0B0B0C] flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#0B0B0C]/60" />
          <span>{backLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (isMobile) setMobileOpen(false);
            onLogout();
          }}
          className="w-full text-left px-3.5 py-2.5 rounded-sm font-mono text-xs font-semibold text-[#E11D48] hover:bg-rose-50 flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <LogOut01 className="w-4 h-4 text-[#E11D48]" />
          <span>{logoutLabel}</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Top Menubar */}
      <div className="md:hidden sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-[#0B0B0C]/15 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/images/logo-baru.png"
            alt="Logo Jualin"
            className="h-9 w-auto object-contain"
          />
          <span className="font-mono text-[10px] font-bold bg-[#0B0B0C] text-[#E1BEEF] px-2 py-0.5 rounded-sm tracking-wider uppercase">
            {badgeLabel}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-sm border border-[#0B0B0C]/25 bg-[#F4F4F0] text-[#0B0B0C] hover:border-[#0B0B0C] transition-colors cursor-pointer"
          aria-label="Buka menu dashboard"
        >
          <Menu01 className="w-5 h-5" />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 sticky top-0 h-screen bg-white border-r border-[#0B0B0C]/15 flex-col justify-between shrink-0 overflow-y-auto">
        {sidebarContent(false)}
      </aside>

      {/* Mobile Slide-in Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/50"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative z-10 w-72 max-w-[85vw] h-full bg-white border-r border-[#0B0B0C] flex flex-col justify-between overflow-y-auto shadow-2xl"
            >
              {sidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
