import React from 'react';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Tidak Ada Data',
  description = 'Belum ada item yang ditemukan pada bagian ini.',
  action,
  icon,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white border border-dashed border-[#CE93D8] rounded-2xl">
      <div className="w-16 h-16 rounded-full bg-[#E1BEEF]/40 flex items-center justify-center text-[#5E369C] mb-4">
        {icon || (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        )}
      </div>
      <h3 className="text-base font-bold text-[#1F1235] mb-1">{title}</h3>
      <p className="text-xs sm:text-sm text-[#6E5D85] max-w-sm mb-6">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
};

export const ErrorState: React.FC<{ message?: string; onRetry?: () => void }> = ({
  message = 'Terjadi kesalahan saat memuat data.',
  onRetry,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-[#FFF1F2] border border-[#E11D48]/20 rounded-2xl">
      <div className="w-12 h-12 rounded-full bg-[#E11D48]/10 flex items-center justify-center text-[#E11D48] mb-3">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h4 className="text-sm font-bold text-[#E11D48] mb-1">Gagal Memuat</h4>
      <p className="text-xs text-[#6E5D85] mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-white border border-[#EAE2F2] hover:border-[#CE93D8] text-xs font-bold text-[#1F1235] rounded-xl shadow-xs"
        >
          Coba Lagi
        </button>
      )}
    </div>
  );
};
