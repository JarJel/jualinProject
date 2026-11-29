import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from '@untitledui/icons';

export interface DropdownOption {
  value: string | number;
  label: string;
  description?: string;
  badge?: string;
}

export interface CustomDropdownProps {
  label?: string;
  options: DropdownOption[];
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export const CustomDropdown: React.FC<CustomDropdownProps> = ({
  label,
  options,
  value,
  onChange,
  placeholder = 'Pilih opsi...',
  error,
  helperText,
  disabled = false,
  required = false,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => String(opt.value) === String(value));

  // Tutup dropdown ketika klik di luar elemen
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (val: string | number) => {
    onChange(String(val));
    setIsOpen(false);
  };

  return (
    <div className={`w-full relative ${className}`} ref={containerRef}>
      {label && (
        <label className="block font-mono text-xs font-bold uppercase text-[#0B0B0C] mb-1.5 flex items-center justify-between">
          <span>
            {label}
            {required && <span className="text-rose-600 ml-1">*</span>}
          </span>
        </label>
      )}

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`w-full px-3.5 py-2.5 rounded-sm text-xs font-semibold text-left transition-all duration-150 flex items-center justify-between border bg-white cursor-pointer ${
          disabled
            ? 'bg-[#F4F4F0] text-[#0B0B0C]/40 border-[#0B0B0C]/15 cursor-not-allowed opacity-60'
            : error
            ? 'border-rose-600 text-[#0B0B0C]'
            : isOpen
            ? 'border-[#0B0B0C] text-[#0B0B0C]'
            : 'border-[#0B0B0C]/25 hover:border-[#0B0B0C] text-[#0B0B0C]'
        }`}
      >
        <span className={selectedOption ? 'text-[#0B0B0C]' : 'text-[#0B0B0C]/50'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#0B0B0C]/60 transition-transform duration-200 shrink-0 ml-2 ${
            isOpen ? 'rotate-180 text-[#0B0B0C]' : ''
          }`}
        />
      </button>

      {/* Popover Options List */}
      {isOpen && (
        <div className="absolute z-50 mt-1.5 w-full bg-white border border-[#0B0B0C] rounded-sm shadow-lg py-1 max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
          {options.length === 0 ? (
            <div className="px-4 py-3 font-mono text-xs text-[#0B0B0C]/50 text-center">
              Tidak ada pilihan tersedia
            </div>
          ) : (
            options.map((option) => {
              const isSelected = String(option.value) === String(value);
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B0B0C] text-[#E1BEEF] font-bold'
                      : 'text-[#0B0B0C] hover:bg-[#F4F4F0] font-medium'
                  }`}
                >
                  <div className="flex flex-col pr-2">
                    <span className="flex items-center gap-2">
                      {option.label}
                      {option.badge && (
                        <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded-xs font-semibold border ${
                          isSelected
                            ? 'bg-[#5E369C] text-[#FAF7FC] border-[#5E369C]'
                            : 'bg-[#F4F4F0] text-[#0B0B0C] border-[#0B0B0C]/20'
                        }`}>
                          {option.badge}
                        </span>
                      )}
                    </span>
                    {option.description && (
                      <span className={`text-[10px] font-normal mt-0.5 ${
                        isSelected ? 'text-[#E1BEEF]/80' : 'text-[#0B0B0C]/60'
                      }`}>
                        {option.description}
                      </span>
                    )}
                  </div>
                  {isSelected && (
                    <Check className="w-4 h-4 text-[#5E369C] shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>
      )}

      {error && <p className="mt-1 text-[11px] text-[#E11D48]">{error}</p>}
      {!error && helperText && <p className="mt-1 text-[11px] text-[#6E5D85]">{helperText}</p>}
    </div>
  );
};

export default CustomDropdown;
