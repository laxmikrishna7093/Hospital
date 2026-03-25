// src/app/(user)/user/home/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  IoSearch,
  IoVideocam,
  IoAlertCircle,
  IoFlask,
  IoHeart,
  IoMedical,
  IoArrowForward,
  IoLocation,
  IoStar,
  IoTime,
} from 'react-icons/io5';
import { FaHospital, FaUserMd } from 'react-icons/fa';
import Card, { CardContent } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/Spinner';

const quickActions = [
  {
    name: 'Online Consultation',
    description: 'Consult with doctors via video call',
    icon: IoVideocam,
    href: '/user/online-consultation',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    name: 'In-Hospital Consultation',
    description: 'Book appointments at hospitals',
    icon: FaHospital,
    href: '/user/hospitals',
    color: 'from-green-500 to-teal-500',
  },
  {
    name: 'Emergency',
    description: 'Get immediate emergency assistance',
    icon: IoAlertCircle,
    href: '/user/emergency',
    color: 'from-red-500 to-orange-500',
  },
  {
    name: 'Labs',
    description: 'Book lab tests and diagnostics',
    icon: IoFlask,
    href: '/user/labs',
    color: 'from-purple-500 to-pink-500',
    comingSoon: true,
  },
  {
    name: 'Healthcare Escort',
    description: 'Get assistance for hospital visits',
    icon: IoHeart,
    href: '/user/healthcare-escort',
    color: 'from-pink-500 to-rose-500',
    comingSoon: true,
  },
  {
    name: 'Specializations',
    description: 'Browse by medical specialty',
    icon: IoMedical,
    href: '/user/specializations',
    color: 'from-indigo-500 to-purple-500',
  },
];

const specializations = [
  { name: 'Cardiology', icon: '❤️' },
  { name: 'Dermatology', icon: '🧴' },
  { name: 'Orthopedics', icon: '🦴' },
  { name: 'Pediatrics', icon: '👶' },
  { name: 'Neurology', icon: '🧠' },
  { name: 'Gynecology', icon: '👩' },
  { name: 'ENT', icon: '👂' },
  { name: 'Ophthalmology', icon: '👁️' },
];

export default function UserHomePage() {
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [hospitals, setHospitals] = useState([]);
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Location error:', error);
        }
      );
    }

    fetchHospitals();
  }, []);

  const fetchHospitals = async () => {
    try {
      const response = await fetch('/api/hospitals?limit=6&status=ACTIVE');
      const data = await response.json();

      if (response.ok) {
        setHospitals(data.hospitals);
      }
    } catch (error) {
      console.error('Fetch hospitals error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/user/hospitals?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen">
      {/* Hero Section with Search */}
      <section className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-4xl font-bold text-white mb-4"
          >
            Find the Right Care for You
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-indigo-100 mb-8"
          >
            Search for hospitals, doctors, and medical services near you
          </motion.p>

          {/* Search Bar */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onSubmit={handleSearch}
            className="relative max-w-2xl mx-auto"
          >
            <div className="flex items-center bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="flex-1 flex items-center gap-3 px-4">
                <IoSearch className="w-6 h-6 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search hospitals, doctors, specializations..."
                  className="w-full py-4 outline-none text-gray-700"
                />
              </div>
              <button
                type="submit"
                className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-8 py-4 font-medium hover:from-indigo-600 hover:to-purple-700 transition-colors"
              >
                Search
              </button>
            </div>
          </motion.form>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {quickActions.map((action, index) => (
              <motion.div
                key={action.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link href={action.href}>
                  <Card
                    hover
                    className={`h-full ${action.comingSoon ? 'opacity-75' : ''}`}
                  >
                    <CardContent className="p-4 text-center">
                      <div
                        className={`w-14 h-14 mx-auto rounded-xl bg-gradient-to-r ${action.color} flex items-center justify-center mb-3`}
                      >
                        <action.icon className="w-7 h-7 text-white" />
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm mb-1">
                        {action.name}
                      </h3>
                      <p className="text-xs text-gray-500">{action.description}</p>
                      {action.comingSoon && (
                        <Badge variant="warning" className="mt-2">
                          Coming Soon
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Specializations */}
      <section className="py-12 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Browse by Specialization
            </h2>
            <Link href="/user/specializations">
              <Button variant="ghost" icon={IoArrowForward} iconPosition="right">
                View All
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {specializations.map((spec, index) => (
              <motion.div
                key={spec.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/user/specializations?spec=${spec.name}`}>
                  <Card hover className="text-center">
                    <CardContent className="p-4">
                      <span className="text-3xl mb-2 block">{spec.icon}</span>
                      <p className="text-sm font-medium text-gray-900">{spec.name}</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Nearby Hospitals */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Nearby Hospitals</h2>
              <p className="text-gray-500 mt-1">Top-rated hospitals in your area</p>
            </div>
            <Link href="/user/hospitals">
              <Button variant="ghost" icon={IoArrowForward} iconPosition="right">
                View All
              </Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hospitals.map((hospital, index) => (
              <motion.div
                key={hospital.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link href={`/user/hospitals/${hospital.id}`}>
                  <Card hover className="h-full">
                    <CardContent className="p-0">
                      <div className="h-40 bg-gradient-to-r from-indigo-100 to-purple-100 flex items-center justify-center">
                        <FaHospital className="w-16 h-16 text-indigo-300" />
                      </div>
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">
                            {hospital.name}
                          </h3>
                          <Badge
                            variant={
                              hospital.type === 'MULTI_SPECIALITY'
                                ? 'info'
                                : 'success'
                            }
                          >
                            {hospital.type.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500 flex items-center gap-1 mb-2">
                          <IoLocation className="w-4 h-4" />
                          {hospital.city}, {hospital.state}
                        </p>
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-1 text-yellow-500">
                            <IoStar className="w-4 h-4 fill-current" />
                            <span className="text-sm font-medium">4.5</span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-500 text-sm">
                            <FaUserMd className="w-4 h-4" />
                            {hospital._count?.doctors || 0} Doctors
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16 px-4 bg-gradient-to-r from-indigo-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Need Help Finding the Right Care?
          </h2>
          <p className="text-indigo-100 mb-8">
            Our support team is available 24/7 to assist you
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="bg-white text-indigo-600 hover:bg-gray-100">
              Contact Us
            </Button>
            <Button className="border-2 border-white text-white hover:bg-white/10">
              Call: +91 1234567890
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}