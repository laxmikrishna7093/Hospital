// src/app/(auth)/layout.js
import { Suspense } from 'react';

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );
}

export default function AuthLayout({ children }) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <div className="min-h-screen bg-gray-50">
        {children}
      </div>
    </Suspense>
  );
}