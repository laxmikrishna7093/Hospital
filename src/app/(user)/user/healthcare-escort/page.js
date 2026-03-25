// src/app/(user)/user/healthcare-escort/page.js
'use client';

import { motion } from 'framer-motion';
import { IoHeart, IoNotifications } from 'react-icons/io5';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

export default function HealthcareEscortPage() {
  const handleNotify = () => {
    toast.success('We will notify you when this feature is available!');
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-lg"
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
          className="w-32 h-32 mx-auto mb-8 bg-gradient-to-r from-pink-500 to-red-500 rounded-3xl flex items-center justify-center shadow-2xl"
        >
          <IoHeart className="w-16 h-16 text-white" />
        </motion.div>

        <h1 className="text-4xl font-bold text-gray-900 mb-4">Coming Soon!</h1>
        <p className="text-xl text-gray-500 mb-8">
          Healthcare Escort service is under development. We'll help you get
          assistance for hospital visits soon!
        </p>

        <div className="bg-gradient-to-r from-pink-50 to-red-50 rounded-2xl p-6 mb-8">
          <h3 className="font-semibold text-gray-900 mb-3">What to expect:</h3>
          <ul className="text-left text-gray-600 space-y-2">
            <li className="flex items-center gap-2">
              <span className="text-pink-500">✓</span> Trained healthcare escorts
            </li>
            <li className="flex items-center gap-2">
              <span className="text-pink-500">✓</span> Assistance for elderly patients
            </li>
            <li className="flex items-center gap-2">
              <span className="text-pink-500">✓</span> Hospital navigation help
            </li>
            <li className="flex items-center gap-2">
              <span className="text-pink-500">✓</span> Document and queue management
            </li>
          </ul>
        </div>

        <Button
          icon={IoNotifications}
          onClick={handleNotify}
          className="px-8 py-3"
        >
          Notify Me When Available
        </Button>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 flex items-center justify-center gap-2"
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