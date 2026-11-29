import React, { forwardRef } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  helperText,
  id,
  className = '',
  ...props
}, ref) => {
  const inputId = id || props.name;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-[#1F1235] mb-1.5">
          {label}
        </label>
      )}
      <input
        id={inputId}
        ref={ref}
        className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-sm text-[#1F1235] placeholder-[#6E5D85]/60 transition-colors focus:outline-none focus:ring-2 ${
          error
            ? 'border-[#E11D48] focus:ring-[#E11D48]/30 focus:border-[#E11D48]'
            : 'border-[#EAE2F2] hover:border-[#CE93D8] focus:border-[#5E369C] focus:ring-[#5E369C]/20'
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[#E11D48]">{error}</p>}
      {!error && helperText && <p className="mt-1 text-xs text-[#6E5D85]">{helperText}</p>}
    </div>
  );
});

Input.displayName = 'Input';
