// src/app/(user)/user/labs/page.js
'use client';

import { motion } from 'framer-motion';
import { IoFlask, IoNotifications } from 'react-icons/io5';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

export default function LabsPage() {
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
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
          className="w-32 h-32 mx-auto mb-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl flex items-center justify-center shadow-2xl"
        >
          <IoFlask className="w-16 h-16 text-white" />
        </motion.div>

        <h1 className="text-4xl font-bold text-gray-900 mb-4">Coming Soon!</h1>
        <p className="text-xl text-gray-500 mb-8">
          We're working hard to bring you an amazing lab booking and diagnostics feature.
          Stay tuned for updates!
        </p>

        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 mb-8">
          <h3 className="font-semibold text-gray-900 mb-3">What to expect:</h3>
          <ul className="text-left text-gray-600 space-y-2">
            <li className="flex items-center gap-2">
              <span className="text-purple-500">✓</span> Book lab tests online
            </li>
            <li className="flex items-center gap-2">
              <span className="text-purple-500">✓</span> Home sample collection
            </li>
            <li className="flex items-center gap-2">
              <span className="text-purple-500">✓</span> Digital reports
            </li>
            <li className="flex items-center gap-2">
              <span className="text-purple-500">✓</span> Compare prices across labs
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
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" />
          <div
            className="w-2 h-2 bg-pink-500 rounded-full animate-bounce"
            style={{ animationDelay: '0.1s' }}
          />
          <div
            className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"
            style={{ animationDelay: '0.2s' }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}