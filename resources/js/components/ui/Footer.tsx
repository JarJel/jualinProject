import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0B0B0C] text-[#F4F4F0] py-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="bg-white px-1.5 py-0.5 rounded-sm inline-flex items-center">
            <img src="/images/jualin.png" alt="Jualin" className="h-12 w-auto" />
          </div>
          <span className="text-xs text-white/45">
            &copy; 2026 Multi-University Marketplace ID.
          </span>
        </div>
        <div className="flex items-center gap-6 text-xs font-mono text-white/60">
          <span className="hover:text-[#E1BEEF] cursor-pointer transition-colors">Syarat &amp; Ketentuan</span>
          <span className="hover:text-[#E1BEEF] cursor-pointer transition-colors">Panduan COD</span>
          <span className="hover:text-[#E1BEEF] cursor-pointer transition-colors">Kontak Kampus</span>
        </div>
      </div>
    </footer>
  );
};
