import React, { useEffect, useState } from 'react';
import api from '../../api/client';

export interface FooterProps {
  onNavigate?: (path: string) => void;
}

interface GeoLinkItem {
  name: string;
  slug: string;
  products_count: number;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [campuses, setCampuses] = useState<GeoLinkItem[]>([]);
  const [areas, setAreas] = useState<GeoLinkItem[]>([]);

  useEffect(() => {
    api
      .get<{ campuses?: GeoLinkItem[]; areas?: GeoLinkItem[] }>('/geo/popular')
      .then((res) => {
        if (res?.campuses) setCampuses(res.campuses);
        if (res?.areas) setAreas(res.areas);
      })
      .catch(() => {});
  }, []);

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
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
        {(campuses.length > 0 || areas.length > 0) && (
          <div className="pb-8 border-b border-white/10 grid sm:grid-cols-2 gap-6">
            {campuses.length > 0 && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#E1BEEF] font-bold mb-2.5">
                  Kampus Populer
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-white/65">
                  {campuses.map((c) => (
                    <a
                      key={c.slug}
                      href={`/kampus/${c.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleLinkClick(`/kampus/${c.slug}`);
                      }}
                      className="hover:text-[#E1BEEF] transition-colors"
                    >
                      {c.name}
                    </a>
                  ))}
                </div>
              </div>
            )}
            {areas.length > 0 && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#E1BEEF] font-bold mb-2.5">
                  Area &amp; Kota Populer
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-white/65">
                  {areas.map((a) => (
                    <a
                      key={a.slug}
                      href={`/area/${a.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleLinkClick(`/area/${a.slug}`);
                      }}
                      className="hover:text-[#E1BEEF] transition-colors"
                    >
                      {a.name}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="bg-white px-2.5 py-1.5 rounded-sm inline-flex items-center">
            <img src="/images/logobaru.png" alt="Jualin" className="h-12 w-auto" />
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
      </div>
    </footer>
  );
};
