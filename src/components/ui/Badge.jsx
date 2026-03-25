// src/components/ui/Badge.jsx
'use client';

import { motion } from 'framer-motion';

export default function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: 'badge-gray',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    info: 'badge-info',
  };

  return (
    <motion.span
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={`badge ${variants[variant]} ${className}`}
    >
      {children}
    </motion.span>
  );
}