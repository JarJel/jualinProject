import React from 'react';
import { AlertTriangle, CheckCircle, SlashCircle01 } from '@untitledui/icons';

export interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary' | 'warning';
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  variant = 'primary',
  isLoading = false,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  const confirmBtnClass =
    variant === 'danger'
      ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-700'
      : variant === 'warning'
      ? 'bg-amber-500 hover:bg-amber-600 text-[#0B0B0C] border-amber-600'
      : 'bg-[#0B0B0C] hover:bg-[#5E369C] text-[#E1BEEF] hover:text-white border-[#0B0B0C]';

  const Icon =
    variant === 'danger'
      ? SlashCircle01
      : variant === 'warning'
      ? AlertTriangle
      : CheckCircle;

  const iconColorClass =
    variant === 'danger'
      ? 'text-rose-600 bg-rose-50 border-rose-200'
      : variant === 'warning'
      ? 'text-amber-600 bg-amber-50 border-amber-200'
      : 'text-[#5E369C] bg-[#F4F4F0] border-[#0B0B0C]/20';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#0B0B0C]/65 backdrop-blur-[2px] transition-opacity"
        onClick={!isLoading ? onCancel : undefined}
      />
      <div className="relative z-10 bg-white rounded-sm max-w-md w-full p-6 border border-[#0B0B0C] shadow-[6px_6px_0px_0px_#0B0B0C] space-y-5">
        <div className="flex items-start gap-3.5">
          <div className={`w-10 h-10 rounded-sm border flex items-center justify-center shrink-0 ${iconColorClass}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-[#0B0B0C] leading-snug">
              {title}
            </h3>
            <p className="text-xs text-[#0B0B0C]/70 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#0B0B0C]/15 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="px-4 py-2 font-mono text-xs font-bold uppercase text-[#0B0B0C]/70 hover:text-[#0B0B0C] bg-[#F4F4F0] hover:bg-[#0B0B0C]/10 rounded-sm border border-[#0B0B0C]/20 transition-colors cursor-pointer disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className={`px-4 py-2 font-mono text-xs font-bold uppercase rounded-sm border transition-colors cursor-pointer disabled:opacity-50 ${confirmBtnClass}`}
          >
            {isLoading ? 'Memproses...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
