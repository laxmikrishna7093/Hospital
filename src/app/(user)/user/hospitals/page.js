// src/app/(user)/user/hospitals/page.js
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  IoSearch,
  IoFilter,
  IoLocation,
  IoStar,
  IoTime,
  IoMap,
  IoList,
} from 'react-icons/io5';
import { FaHospital, FaUserMd } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Card, { CardContent } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Pagination from '@/components/ui/Pagination';
import SearchBar from '@/components/ui/SearchBar';
import { PageLoader } from '@/components/ui/Spinner';

const hospitalTypes = [
  { value: '', label: 'All Types' },
  { value: 'MULTI_SPECIALITY', label: 'Multi Speciality' },
  { value: 'NORMAL', label: 'Normal' },
  { value: 'CLINIC', label: 'Clinic' },
];

function HospitalsContent() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [hospitals, setHospitals] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  });
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [filters, setFilters] = useState({
    state: '',
    city: '',
    type: '',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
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
  }, []);

  useEffect(() => {
    fetchHospitals();
  }, [pagination.page, search, filters]);

  const fetchHospitals = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        search,
        status: 'ACTIVE',
        ...filters,
      });

      if (userLocation) {
        params.append('lat', userLocation.lat);
        params.append('lng', userLocation.lng);
      }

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

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const formatTimings = (timings) => {
    if (!timings) return 'Open 24/7';
    if (timings.is24x7) return 'Open 24/7';
    if (timings.open && timings.close) return `${timings.open} - ${timings.close}`;
    return 'Open 24/7';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Find Hospitals</h1>
          <p className="text-gray-500 mt-2">
            Discover hospitals near you and book appointments
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <SearchBar
                placeholder="Search by hospital name, city, or specialization..."
                value={search}
                onChange={(value) => {
                  setSearch(value);
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                onClear={() => setSearch('')}
              />
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                icon={IoFilter}
                onClick={() => setShowFilters(!showFilters)}
              >
                Filters
              </Button>
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'grid' ? 'bg-white shadow-sm' : ''
                  }`}
                >
                  <IoList className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'map' ? 'bg-white shadow-sm' : ''
                  }`}
                >
                  <IoMap className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Filter Options */}
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="mt-4 pt-4 border-t border-gray-100"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Input
                  placeholder="State"
                  value={filters.state}
                  onChange={(e) => handleFilterChange('state', e.target.value)}
                />
                <Input
                  placeholder="City"
                  value={filters.city}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                />
                <Select
                  placeholder="Hospital Type"
                  options={hospitalTypes}
                  value={filters.type}
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                />
                <Button
                  variant="secondary"
                  onClick={() => {
                    setFilters({ state: '', city: '', type: '' });
                    setPagination((prev) => ({ ...prev, page: 1 }));
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing {hospitals.length} of {pagination.total} hospitals
          </p>
        </div>

        {/* Hospitals Grid */}
        {loading ? (
          <PageLoader />
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hospitals.map((hospital, index) => (
                <motion.div
                  key={hospital.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link href={`/user/hospitals/${hospital.id}`}>
                    <Card hover className="h-full">
                      <CardContent className="p-0">
                        <div className="h-40 bg-gradient-to-r from-indigo-100 to-purple-100 flex items-center justify-center relative">
                          <FaHospital className="w-16 h-16 text-indigo-300" />
                          {hospital.emergencyService && (
                            <Badge
                              variant="danger"
                              className="absolute top-3 right-3"
                            >
                              24/7 Emergency
                            </Badge>
                          )}
                        </div>
                        <div className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-semibold text-gray-900 line-clamp-1">
                              {hospital.name}
                            </h3>
                          </div>
                          <Badge
                            variant={
                              hospital.type === 'MULTI_SPECIALITY'
                                ? 'info'
                                : hospital.type === 'CLINIC'
                                ? 'warning'
                                : 'success'
                            }
                            className="mb-2"
                          >
                            {hospital.type.replace('_', ' ')}
                          </Badge>
                          <p className="text-sm text-gray-500 flex items-center gap-1 mb-2">
                            <IoLocation className="w-4 h-4 flex-shrink-0" />
                            <span className="line-clamp-1">
                              {hospital.city}, {hospital.state}
                            </span>
                          </p>
                          <p className="text-sm text-gray-500 flex items-center gap-1 mb-3">
                            <IoTime className="w-4 h-4 flex-shrink-0" />
                            {formatTimings(hospital.timings)}  {/* ✅ fixed */}
                          </p>
                          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                            <div className="flex items-center gap-1 text-yellow-500">
                              <IoStar className="w-4 h-4 fill-current" />
                              <span className="text-sm font-medium">4.5</span>
                              <span className="text-gray-400 text-sm">(120)</span>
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

            {hospitals.length === 0 && (
              <div className="text-center py-16">
                <FaHospital className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No Hospitals Found
                </h3>
                <p className="text-gray-500">
                  Try adjusting your search or filters
                </p>
              </div>
            )}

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
        )}
      </div>
    </div>
  );
}

export default function UserHospitalsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <HospitalsContent />
    </Suspense>
  );
}
