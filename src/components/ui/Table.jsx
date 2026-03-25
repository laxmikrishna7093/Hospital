// src/components/ui/Table.jsx
'use client';

import { motion } from 'framer-motion';
import { IoChevronUp, IoChevronDown } from 'react-icons/io5';

export default function Table({ children, className = '' }) {
  return (
    <div className="table-container">
      <table className={`table ${className}`}>{children}</table>
    </div>
  );
}

export function TableHead({ children }) {
  return <thead>{children}</thead>;
}

export function TableBody({ children }) {
  return <tbody className="divide-y divide-gray-200">{children}</tbody>;
}

export function TableRow({ children, index = 0, onClick }) {
  return (
    <motion.tr
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={onClick}
      className={onClick ? 'cursor-pointer' : ''}
    >
      {children}
    </motion.tr>
  );
}

export function TableHeader({ children, sortable, sortDirection, onSort, className = '' }) {
  return (
    <th
      className={`${sortable ? 'cursor-pointer hover:bg-gray-100' : ''} ${className}`}
      onClick={sortable ? onSort : undefined}
    >
      <div className="flex items-center gap-2">
        {children}
        {sortable && (
          <span className="text-gray-400">
            {sortDirection === 'asc' ? (
              <IoChevronUp className="w-4 h-4" />
            ) : sortDirection === 'desc' ? (
              <IoChevronDown className="w-4 h-4" />
            ) : (
              <div className="w-4 h-4 flex flex-col">
                <IoChevronUp className="w-4 h-2" />
                <IoChevronDown className="w-4 h-2" />
              </div>
            )}
          </span>
        )}
      </div>
    </th>
  );
}

export function TableCell({ children, className = '' }) {
  return <td className={className}>{children}</td>;
}