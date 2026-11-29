import React from 'react';

export interface SnackbarProps {
  message: { type: 'success' | 'error'; text: string } | null;
  onClose: () => void;
}

export const Snackbar: React.FC<SnackbarProps> = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div
      className={`fixed top-5 right-5 z-60 px-4 py-3 rounded-sm border font-mono text-xs font-bold shadow-[4px_4px_0px_0px_#0B0B0C] flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-150 ${
        message.type === 'success'
          ? 'bg-[#0B0B0C] text-[#E1BEEF] border-[#0B0B0C]'
          : 'bg-rose-600 text-white border-rose-800'
      }`}
    >
      <span>{message.text}</span>
      <button
        type="button"
        onClick={onClose}
        className="opacity-70 hover:opacity-100 cursor-pointer"
        aria-label="Tutup notifikasi"
      >
        ✕
      </button>
    </div>
  );
};
