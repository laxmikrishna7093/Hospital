// src/app/layout.js
import { Inter } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import ToastProvider from '@/components/ui/Toast';
import AuthProvider from '@/components/providers/AuthProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Hospital Management System - MediCare',
  description: 'Complete hospital management solution',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </head>
      <body className={inter.className}>
        <ToastProvider />
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}