import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-base px-6 py-3.5 gap-2.5',
  };

  const variantClasses = {
    primary: 'bg-[#5E369C] hover:bg-[#4E2985] text-white focus:ring-[#5E369C] shadow-sm hover:shadow',
    accent: 'bg-[#EC407A] hover:bg-[#D82E67] text-white focus:ring-[#EC407A] shadow-sm hover:shadow',
    secondary: 'bg-[#FAF7FC] text-[#5E369C] hover:bg-[#E1BEEF]/40 border border-[#CE93D8] focus:ring-[#CE93D8]',
    outline: 'border border-[#EAE2F2] bg-white text-[#1F1235] hover:bg-[#FAF7FC] hover:border-[#CE93D8] focus:ring-[#5E369C]',
    ghost: 'text-[#6E5D85] hover:text-[#5E369C] hover:bg-[#FAF7FC] focus:ring-[#5E369C]',
    danger: 'bg-[#E11D48] hover:bg-[#BE123C] text-white focus:ring-[#E11D48]',
  };

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
        </svg>
      )}
      {children}
    </button>
  );
};
