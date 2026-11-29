import React, { forwardRef } from 'react';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options?: Array<{ value: string | number; label: string }>;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({
  label,
  error,
  helperText,
  options,
  children,
  id,
  className = '',
  ...props
}, ref) => {
  const selectId = id || props.name;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-semibold text-[#1F1235] mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          ref={ref}
          className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-sm text-[#1F1235] transition-colors appearance-none focus:outline-none focus:ring-2 ${
            error
              ? 'border-[#E11D48] focus:ring-[#E11D48]/30 focus:border-[#E11D48]'
              : 'border-[#EAE2F2] hover:border-[#CE93D8] focus:border-[#5E369C] focus:ring-[#5E369C]/20'
          } ${className}`}
          {...props}
        >
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[#6E5D85]">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
      {error && <p className="mt-1 text-xs text-[#E11D48]">{error}</p>}
      {!error && helperText && <p className="mt-1 text-xs text-[#6E5D85]">{helperText}</p>}
    </div>
  );
});

Select.displayName = 'Select';
