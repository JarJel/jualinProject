import React, { useId, useRef, useState, useEffect } from 'react';

export interface CodeSlotsProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (code: string) => void;
  onComplete?: (code: string) => void;
  status?: 'idle' | 'error' | 'success';
  mask?: boolean;
  caret?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  accentColor?: string;
  inkColor?: string;
  slotColor?: string;
  digitColor?: string;
  dangerColor?: string;
  slotSize?: number;
  gap?: number;
  radius?: number;
  ariaLabel?: string;
  className?: string;
}

const digitsOf = (raw: string | undefined) => String(raw ?? '').replace(/\D/g, '');
const toSlots = (raw: string | undefined, n: number) => {
  const d = digitsOf(raw).slice(0, n);
  return Array.from({ length: n }, (_, i) => d[i] ?? '');
};
const firstEmptyOf = (slots: string[]) => {
  const i = slots.indexOf('');
  return i === -1 ? slots.length - 1 : i;
};
const isFull = (slots: string[]) => slots.every(Boolean);

export const CodeSlots: React.FC<CodeSlotsProps> = ({
  length = 6,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  status = 'idle',
  mask = false,
  caret = true,
  disabled = false,
  autoFocus = false,
  accentColor = '#5E369C',
  inkColor = '#EC407A',
  slotColor = '#F5EFFC',
  digitColor = '#1F1235',
  dangerColor = '#E11D48',
  slotSize = 48,
  gap = 10,
  radius = 16,
  ariaLabel = 'One-time code',
  className = ''
}) => {
  const uid = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  const [slots, setSlots] = useState(() => toSlots(value ?? defaultValue, length));
  const [active, setActive] = useState(() => firstEmptyOf(slots));
  const [focused, setFocused] = useState(false);

  const slotsRef = useRef(slots);
  slotsRef.current = slots;

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    if (value !== undefined) {
      const clean = digitsOf(value).slice(0, length);
      const next = toSlots(clean, length);
      setSlots(next);
      setActive(firstEmptyOf(next));
    }
  }, [value, length]);

  // Handle status error: reset otomatis dengan efek shaking/clear
  useEffect(() => {
    if (status === 'error') {
      const timer = setTimeout(() => {
        const next = Array.from({ length }, () => '');
        setSlots(next);
        setActive(0);
        onChange?.('');
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [status, length, onChange]);

  const commit = (next: string[]) => {
    const prev = slotsRef.current;
    setSlots(next);
    const code = next.join('');
    onChange?.(code);
    if (!isFull(prev) && isFull(next)) {
      onComplete?.(code);
    }
  };

  const insert = (raw: string, from = active) => {
    const digits = digitsOf(raw);
    if (!digits) return;
    const next = [...slotsRef.current];
    let i = from;
    for (const ch of digits) {
      if (i >= length) break;
      next[i] = ch;
      i += 1;
    }
    commit(next);
    setActive(Math.min(i, length - 1));
  };

  const clearSlot = (i: number, stepBack = false) => {
    const next = [...slotsRef.current];
    if (!next[i]) {
      if (stepBack) setActive(Math.max(0, i));
      return;
    }
    next[i] = '';
    commit(next);
    if (stepBack) setActive(Math.max(0, i));
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled || status === 'success') return;
    const k = e.key;
    if (/^[0-9]$/.test(k)) {
      e.preventDefault();
      insert(k);
    } else if (k === 'Backspace') {
      e.preventDefault();
      if (slots[active]) clearSlot(active);
      else if (active > 0) clearSlot(active - 1, true);
    } else if (k === 'Delete') {
      e.preventDefault();
      clearSlot(active);
    } else if (k === 'ArrowLeft') {
      e.preventDefault();
      setActive(Math.max(0, active - 1));
    } else if (k === 'ArrowRight') {
      e.preventDefault();
      setActive(Math.min(length - 1, active + 1));
    }
  };

  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (disabled || status === 'success') return;
    e.preventDefault();
    insert(e.clipboardData.getData('text'));
  };

  const onInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled || status === 'success') return;
    const d = digitsOf(e.target.value);
    if (!d) return;
    insert(d, d.length === 1 ? active : 0);
  };

  const onRowClick = (index: number) => {
    if (disabled || status === 'success') return;
    setActive(index);
    inputRef.current?.focus();
  };

  const height = Math.round(slotSize * 1.18);

  return (
    <div
      className={`relative inline-block select-none ${className}`}
      style={{
        width: `${length * slotSize + (length - 1) * gap}px`
      }}
    >
      {/* Hidden real input */}
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={length}
        aria-label={ariaLabel}
        disabled={disabled}
        readOnly={status === 'success'}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onChange={onInput}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="absolute inset-0 z-10 w-full h-full opacity-0 cursor-pointer pointer-events-auto"
      />

      {/* Slots visual row */}
      <div
        ref={rowRef}
        className={`flex items-center justify-between ${
          status === 'error' ? 'animate-shake' : ''
        }`}
        style={{ gap: `${gap}px` }}
      >
        {slots.map((digit, i) => {
          const isCurrent = focused && i === active && status !== 'success';
          const isFilled = Boolean(digit);
          const isSuccess = status === 'success';
          const isError = status === 'error';

          return (
            <div
              key={i}
              onClick={() => onRowClick(i)}
              style={{
                width: `${slotSize}px`,
                height: `${height}px`,
                borderRadius: `${radius}px`,
                backgroundColor: isSuccess
                  ? '#E1BEEF'
                  : isError
                  ? '#FFE4E6'
                  : isFilled
                  ? '#FAF7FC'
                  : slotColor,
                borderColor: isSuccess
                  ? accentColor
                  : isError
                  ? dangerColor
                  : isCurrent
                  ? inkColor
                  : '#EAE2F2',
                color: isError ? dangerColor : digitColor
              }}
              className={`relative flex items-center justify-center font-mono font-bold text-xl sm:text-2xl transition-all duration-200 border-2 shadow-xs ${
                isCurrent ? 'ring-3 ring-[#EC407A]/25 scale-105' : ''
              } ${isSuccess ? 'scale-102 border-[#5E369C]' : ''}`}
            >
              {/* Digit atau Mask */}
              {isFilled ? (
                <span className="transform transition-transform animate-in zoom-in-75 duration-150">
                  {mask ? '•' : digit}
                </span>
              ) : null}

              {/* Blinking Caret di slot aktif */}
              {isCurrent && !isFilled && caret && (
                <span
                  className="w-0.5 h-6 rounded-full animate-pulse"
                  style={{ backgroundColor: inkColor }}
                />
              )}
            </div>
          );
        })}
      </div>

      <span id={`${uid}-count`} className="sr-only" aria-live="polite">
        {status === 'success'
          ? 'Kode OTP diterima'
          : `${slots.filter(Boolean).length} dari ${length} digit terisi`}
      </span>
    </div>
  );
};

export default CodeSlots;
