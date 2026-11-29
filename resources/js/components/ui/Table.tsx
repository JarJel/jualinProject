import React from 'react';

export interface TableProps {
  headers: string[];
  children: React.ReactNode;
  className?: string;
}

export const Table: React.FC<TableProps> = ({ headers, children, className = '' }) => {
  return (
    <div className={`overflow-x-auto rounded-2xl border border-[#EAE2F2] bg-white ${className}`}>
      <table className="w-full text-left text-sm text-[#1F1235]">
        <thead className="bg-[#FAF7FC] border-b border-[#EAE2F2] text-xs font-bold text-[#6E5D85] uppercase tracking-wider">
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="px-5 py-3.5">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EAE2F2]">{children}</tbody>
      </table>
    </div>
  );
};

export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({ children, className = '', ...props }) => (
  <tr className={`hover:bg-[#FAF7FC]/80 transition-colors ${className}`} {...props}>
    {children}
  </tr>
);

export const TableCell: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({ children, className = '', ...props }) => (
  <td className={`px-5 py-4 text-xs sm:text-sm ${className}`} {...props}>
    {children}
  </td>
);
