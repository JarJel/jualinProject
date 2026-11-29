import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  highlight?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  highlight = false,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`bg-white rounded-2xl border transition-all duration-200 ${
        highlight
          ? 'border-[#CE93D8] shadow-md shadow-[#E1BEEF]/30 ring-1 ring-[#CE93D8]/40'
          : 'border-[#EAE2F2] shadow-sm hover:shadow-md'
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`p-5 sm:p-6 border-b border-[#EAE2F2] ${className}`} {...props}>
    {children}
  </div>
);

export const CardBody: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`p-5 sm:p-6 ${className}`} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`p-4 sm:p-6 bg-[#FAF7FC] border-t border-[#EAE2F2] rounded-b-2xl ${className}`} {...props}>
    {children}
  </div>
);
