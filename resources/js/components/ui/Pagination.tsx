import React from 'react';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-1.5 py-4">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1.5 rounded-lg border border-[#EAE2F2] text-xs font-semibold text-[#1F1235] hover:bg-[#FAF7FC] disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Sebelumnya
      </button>

      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
            currentPage === p
              ? 'bg-[#5E369C] text-white shadow-sm'
              : 'border border-[#EAE2F2] text-[#6E5D85] hover:bg-[#FAF7FC] hover:text-[#1F1235]'
          }`}
        >
          {p}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1.5 rounded-lg border border-[#EAE2F2] text-xs font-semibold text-[#1F1235] hover:bg-[#FAF7FC] disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Berikutnya
      </button>
    </div>
  );
};
