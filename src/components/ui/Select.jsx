// src/components/ui/Select.jsx
'use client';

import { forwardRef, Fragment } from 'react';
import { motion } from 'framer-motion';
import { IoChevronDown } from 'react-icons/io5';

const Select = forwardRef(
  (
    {
      label,
      options = [],
      error,
      placeholder = 'Select an option',
      className = '',
      ...props
    },
    ref
  ) => {
    return (
      <div className="space-y-1">
        {label && (
          <label className="block text-sm font-medium text-gray-700">{label}</label>
        )}
        <div className="relative">
          <select
            ref={ref}
            className={`input appearance-none pr-10 ${
              error ? 'input-error' : ''
            } ${className}`}
            {...props}
          >
            <option value="">{placeholder}</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <IoChevronDown className="w-5 h-5 text-gray-400" />
          </div>
        </div>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-red-500"
          >
            {error}
          </motion.p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;