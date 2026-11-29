import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'purple' | 'pink' | 'orchid' | 'success' | 'warning' | 'error' | 'neutral';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'purple',
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 font-semibold',
    md: 'text-xs px-2.5 py-1 font-bold',
  };

  const variantClasses = {
    purple: 'bg-[#E1BEEF]/40 text-[#5E369C] border border-[#CE93D8]/40',
    pink: 'bg-[#EC407A]/10 text-[#EC407A] border border-[#EC407A]/20',
    orchid: 'bg-[#FAF7FC] text-[#5E369C] border border-[#EAE2F2]',
    success: 'bg-[#ECFDF5] text-[#10B981] border border-[#10B981]/20',
    warning: 'bg-[#FFFBEB] text-[#F59E0B] border border-[#F59E0B]/20',
    error: 'bg-[#FFF1F2] text-[#E11D48] border border-[#E11D48]/20',
    neutral: 'bg-slate-100 text-slate-700 border border-slate-200',
  };

  return (
    <span className={`inline-flex items-center rounded-full ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
};
