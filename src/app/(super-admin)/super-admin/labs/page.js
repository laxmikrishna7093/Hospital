// src/app/(super-admin)/super-admin/labs/page.js
'use client';

import { motion } from 'framer-motion';
import { IoFlask, IoNotifications } from 'react-icons/io5';
import Button from '@/components/ui/Button';

export default function LabsPage() {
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
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
          className="w-32 h-32 mx-auto mb-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center"
        >
          <IoFlask className="w-16 h-16 text-white" />
        </motion.div>

        <h1 className="text-4xl font-bold text-gray-900 mb-4">Coming Soon!</h1>
        <p className="text-xl text-gray-500 mb-8 max-w-md mx-auto">
          We're working hard to bring you an amazing lab management feature.
          Stay tuned for updates!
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
          <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" />
          <div
            className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"
            style={{ animationDelay: '0.1s' }}
          />
          <div
            className="w-2 h-2 bg-pink-500 rounded-full animate-bounce"
            style={{ animationDelay: '0.2s' }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}