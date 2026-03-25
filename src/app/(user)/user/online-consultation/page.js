// src/app/(user)/user/online-consultation/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  IoVideocam,
  IoSearch,
  IoLocation,
  IoStar,
  IoFilter,
} from 'react-icons/io5';
import { FaHospital, FaUserMd } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Card, { CardContent } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Pagination from '@/components/ui/Pagination';
import SearchBar from '@/components/ui/SearchBar';
import { PageLoader } from '@/components/ui/Spinner';
import { formatCurrency } from '@/lib/utils';

export default function OnlineConsultationPage() {
  const [loading, setLoading] = useState(true);
  const [hospitals, setHospitals] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  });
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchHospitals();
  }, [pagination.page, search]);

  const fetchHospitals = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        search,
        status: 'ACTIVE',
        onlineConsultation: 'true',
      });

      const response = await fetch(`/api/hospitals?${params}`);
      const data = await response.json();

      if (response.ok) {
        setHospitals(data.hospitals);
        setPagination((prev) => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages,
        }));
      }
    } catch (error) {
      toast.error('Failed to fetch hospitals');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-500 py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-20 h-20 mx-auto mb-6 bg-white rounded-full flex items-center justify-center"
          >
            <IoVideocam className="w-10 h-10 text-blue-600" />
          </motion.div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Online Consultation
          </h1>
          <p className="text-blue-100 text-lg max-w-2xl mx-auto">
            Connect with experienced doctors from the comfort of your home via video consultation
          </p>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-7xl mx-auto px-4 -mt-8">
        <div className="grid md:grid-cols-3 gap-4">
          {[
            {
              icon: '🏠',
              title: 'Consult from Home',
              description: 'No travel required',
            },
            {
              icon: '⏰',
              title: 'Flexible Timing',
              description: 'Book slots that suit you',
            },
            {
              icon: '🔒',
              title: 'Secure & Private',
              description: 'End-to-end encrypted calls',
            },
          ].map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardContent className="p-4 text-center">
                  <span className="text-3xl mb-2 block">{feature.icon}</span>
                  <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                  <p className="text-sm text-gray-500">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Search and Hospitals */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search */}
        <div className="mb-8">
          <SearchBar
            placeholder="Search hospitals or doctors..."
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
            onClear={() => setSearch('')}
            className="max-w-xl mx-auto"
          />
        </div>

        {/* Results */}
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Hospitals with Online Consultation ({pagination.total})
        </h2>

        {loading ? (
          <PageLoader />
        ) : hospitals.length > 0 ? (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hospitals.map((hospital, index) => (
                <motion.div
                  key={hospital.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link href={`/user/hospitals/${hospital.id}?type=online`}>
                    <Card hover className="h-full">
                      <CardContent className="p-0">
                        <div className="h-32 bg-gradient-to-r from-blue-100 to-cyan-100 flex items-center justify-center relative">
                          <FaHospital className="w-12 h-12 text-blue-300" />
                          <Badge
                            variant="info"
                            className="absolute top-3 right-3 bg-blue-500"
                          >
                            <IoVideocam className="w-3 h-3 mr-1" />
                            Online
                          </Badge>
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-gray-900 mb-2">
                            {hospital.name}
                          </h3>
                          <p className="text-sm text-gray-500 flex items-center gap-1 mb-2">
                            <IoLocation className="w-4 h-4" />
                            {hospital.city}, {hospital.state}
                          </p>
                          <div className="flex items-center justify-between mt-3">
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

            {pagination.totalPages > 1 && (
              <div className="mt-8">
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={(page) =>
                    setPagination((prev) => ({ ...prev, page }))
                  }
                />
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <IoVideocam className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Hospitals Found
            </h3>
            <p className="text-gray-500">
              No hospitals with online consultation found
            </p>
          </div>
        )}
      </div>
    </div>
  );
}