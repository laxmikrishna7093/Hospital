// src/app/(super-admin)/super-admin/healthcare-escort/page.js
'use client';

import { motion } from 'framer-motion';
import { IoHeart, IoNotifications } from 'react-icons/io5';
import Button from '@/components/ui/Button';

export default function HealthcareEscortPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
          className="w-32 h-32 mx-auto mb-8 bg-gradient-to-r from-pink-500 to-red-500 rounded-3xl flex items-center justify-center"
        >
          <IoHeart className="w-16 h-16 text-white" />
        </motion.div>

        <h1 className="text-4xl font-bold text-gray-900 mb-4">Coming Soon!</h1>
        <p className="text-xl text-gray-500 mb-8 max-w-md mx-auto">
          Healthcare Escort service is under development. We'll notify you when
          it's ready!
        </p>

        <div className="flex justify-center gap-4">
          <Button icon={IoNotifications}>Notify Me</Button>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 flex items-center justify-center gap-2 text-gray-400"
        >
          <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" />
          <div
            className="w-2 h-2 bg-red-500 rounded-full animate-bounce"
            style={{ animationDelay: '0.1s' }}
          />
          <div
            className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"
            style={{ animationDelay: '0.2s' }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}