// src/components/ui/SearchBar.jsx
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { IoSearch, IoClose } from 'react-icons/io5';

export default function SearchBar({
  placeholder = 'Search...',
  value,
  onChange,
  onClear,
  className = '',
}) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <motion.div
      animate={{ scale: isFocused ? 1.02 : 1 }}
      className={`relative ${className}`}
    >
      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <IoSearch className={`w-5 h-5 ${isFocused ? 'text-indigo-500' : 'text-gray-400'}`} />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        className={`w-full pl-11 pr-10 py-3 border rounded-xl transition-all duration-200 ${
          isFocused
            ? 'border-indigo-500 ring-2 ring-indigo-200'
            : 'border-gray-200 hover:border-gray-300'
        }`}
      />
      {value && (
        <button
          onClick={onClear}
          className="absolute inset-y-0 right-0 pr-4 flex items-center"
        >
          <IoClose className="w-5 h-5 text-gray-400 hover:text-gray-600" />
        </button>
      )}
    </motion.div>
  );
}