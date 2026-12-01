import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, SearchLg, XClose } from '@untitledui/icons';

export interface ComboboxOption {
  value: string;
  label: string;
}

interface SearchableComboboxProps {
  value: string;
  onChange: (value: string) => void;
  options: ComboboxOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyOptionLabel?: string;
  allowCustom?: boolean;
  className?: string;
}

export const SearchableCombobox: React.FC<SearchableComboboxProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Pilih Kampus...',
  searchPlaceholder = 'Cari atau ketik nama kampus...',
  emptyOptionLabel = 'Semua Universitas',
  allowCustom = true,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  // Cari label opsi terpilih
  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : (value || '');

  // Filter opsi berdasarkan search term
  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Cek apakah search term persis ada di opsi
  const exactMatch = options.some(
    (opt) => opt.label.toLowerCase() === searchTerm.trim().toLowerCase()
  );

  // Close when clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (val: string) => {
    onChange(val);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setSearchTerm('');
  };

  const handleCustomApply = () => {
    if (searchTerm.trim()) {
      onChange(searchTerm.trim());
      setIsOpen(false);
      setSearchTerm('');
    }
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) setSearchTerm('');
        }}
        className="w-full h-11 bg-[#F4F4F0] border border-[#0B0B0C]/30 hover:border-[#0B0B0C] focus:border-[#0B0B0C] focus:bg-white rounded-sm px-3.5 text-sm text-left flex items-center justify-between gap-2 transition-colors focus:outline-none cursor-pointer"
      >
        <span className={`truncate ${displayLabel ? 'text-[#0B0B0C]' : 'text-[#0B0B0C]/45'}`}>
          {displayLabel || placeholder}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {value && (
            <span
              onClick={handleClear}
              className="p-0.5 hover:bg-[#0B0B0C]/10 rounded-xs text-[#0B0B0C]/55 hover:text-[#0B0B0C]"
              title="Reset pilihan"
            >
              <XClose className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown className={`w-4 h-4 text-[#0B0B0C]/60 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1.5 bg-white border border-[#0B0B0C] rounded-sm shadow-[4px_4px_0px_0px_#5E369C] overflow-hidden min-w-[240px]">
          {/* Search Input Box */}
          <div className="p-2 border-b border-[#0B0B0C]/15 bg-[#F4F4F0]">
            <div className="relative">
              <SearchLg className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[#0B0B0C]/50" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (filteredOptions.length > 0) {
                      handleSelect(filteredOptions[0].value);
                    } else if (allowCustom && searchTerm.trim()) {
                      handleCustomApply();
                    }
                  }
                }}
                placeholder={searchPlaceholder}
                autoFocus
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-[#0B0B0C]/30 rounded-sm text-xs font-medium text-[#0B0B0C] focus:outline-none focus:border-[#0B0B0C]"
              />
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-56 overflow-y-auto p-1 divide-y divide-[#0B0B0C]/5">
            {/* Opsi default semua kampus jika search kosong */}
            {!searchTerm && (
              <button
                type="button"
                onClick={() => handleSelect('')}
                className={`w-full text-left px-3 py-2 rounded-sm text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                  !value ? 'bg-[#0B0B0C] text-[#E1BEEF]' : 'text-[#0B0B0C]/75 hover:bg-[#F4F4F0] hover:text-[#0B0B0C]'
                }`}
              >
                <span>{emptyOptionLabel}</span>
                {!value && <Check className="w-3.5 h-3.5 text-[#E1BEEF]" />}
              </button>
            )}

            {filteredOptions.map((opt) => {
              const isSelected = value === opt.value || (!value && opt.value === '');
              return (
                <button
                  key={opt.value || 'all'}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  className={`w-full text-left px-3 py-2 rounded-sm text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#0B0B0C] text-[#E1BEEF]' : 'text-[#0B0B0C]/75 hover:bg-[#F4F4F0] hover:text-[#0B0B0C]'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#E1BEEF] shrink-0" />}
                </button>
              );
            })}

            {/* Custom Input Option jika tidak ada di database */}
            {allowCustom && searchTerm.trim() && !exactMatch && (
              <button
                type="button"
                onClick={handleCustomApply}
                className="w-full text-left px-3 py-2.5 rounded-sm text-xs font-bold text-[#5E369C] bg-[#FAF7FC] hover:bg-[#E1BEEF]/30 transition-colors flex items-center justify-between border-t border-[#0B0B0C]/15 mt-1 cursor-pointer"
              >
                <div className="truncate">
                  Gunakan: <strong className="text-[#0B0B0C]">"{searchTerm.trim()}"</strong>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider bg-[#0B0B0C] text-[#E1BEEF] px-1.5 py-0.5 rounded-xs font-bold shrink-0">
                  Kustom
                </span>
              </button>
            )}

            {filteredOptions.length === 0 && (!allowCustom || !searchTerm.trim()) && (
              <div className="p-3 text-center font-mono text-xs text-[#0B0B0C]/55">
                Tidak ada kampus yang cocok.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export default SearchableCombobox;
