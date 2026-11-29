import React from 'react';

export interface ToastProps {
  id?: string;
  type?: 'success' | 'warning' | 'error' | 'info';
  title?: string;
  message: string;
  onClose?: () => void;
}

export const Toast: React.FC<ToastProps> = ({
  type = 'info',
  title,
  message,
  onClose,
}) => {
  const typeStyles = {
    success: 'bg-[#ECFDF5] border-[#10B981] text-[#065F46]',
    warning: 'bg-[#FFFBEB] border-[#F59E0B] text-[#92400E]',
    error: 'bg-[#FFF1F2] border-[#E11D48] text-[#9F1239]',
    info: 'bg-[#FAF7FC] border-[#5E369C] text-[#1F1235]',
  };

  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border shadow-md ${typeStyles[type]} max-w-sm w-full`}>
      <div className="flex-1 text-xs">
        {title && <p className="font-bold mb-0.5">{title}</p>}
        <p className="opacity-90">{message}</p>
      </div>
      {onClose && (
        <button onClick={onClose} className="p-1 opacity-70 hover:opacity-100">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
};
