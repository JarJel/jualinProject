import React from 'react';

export interface FooterProps {
  onNavigate?: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const handleLinkClick = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.href = path;
    }
  };

  return (
    <footer className="bg-[#0B0B0C] text-[#F4F4F0] py-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="bg-white px-2.5 py-1.5 rounded-sm inline-flex items-center">
            <img src="/images/logo-baru2.png" alt="Jualin" className="h-12 w-auto" />
          </div>
          <span className="text-xs text-white/45">
            &copy; 2026 Multi-University Marketplace ID.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-xs font-mono text-white/60">
          <button
            type="button"
            onClick={() => handleLinkClick('/syarat-ketentuan')}
            className="hover:text-[#E1BEEF] cursor-pointer transition-colors"
          >
            Syarat &amp; Ketentuan
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/panduan-cod')}
            className="hover:text-[#E1BEEF] cursor-pointer transition-colors"
          >
            Panduan COD
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/feedback')}
            className="hover:text-[#E1BEEF] cursor-pointer transition-colors"
          >
            Feedback &amp; Saran
          </button>
        </div>
      </div>
    </footer>
  );
};
