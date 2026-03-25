// src/app/(user)/user/specializations/page.js
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  IoSearch,
  IoArrowBack,
  IoLocation,
  IoStar,
} from 'react-icons/io5';
import { FaHospital, FaUserMd } from 'react-icons/fa';
import Card, { CardContent } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import SearchBar from '@/components/ui/SearchBar';
import { PageLoader } from '@/components/ui/Spinner';

const allSpecializations = [
  { name: 'Cardiology', icon: '❤️', description: 'Heart and cardiovascular system' },
  { name: 'Dermatology', icon: '🧴', description: 'Skin, hair, and nails' },
  { name: 'Orthopedics', icon: '🦴', description: 'Bones, joints, and muscles' },
  { name: 'Pediatrics', icon: '👶', description: 'Children and infants' },
  { name: 'Neurology', icon: '🧠', description: 'Brain and nervous system' },
  { name: 'Gynecology', icon: '👩', description: "Women's health" },
  { name: 'ENT', icon: '👂', description: 'Ear, nose, and throat' },
  { name: 'Ophthalmology', icon: '👁️', description: 'Eyes and vision' },
  { name: 'Psychiatry', icon: '🧘', description: 'Mental health' },
  { name: 'Dentistry', icon: '🦷', description: 'Teeth and oral health' },
  { name: 'General Medicine', icon: '💊', description: 'General health issues' },
  { name: 'Gastroenterology', icon: '🍽️', description: 'Digestive system' },
  { name: 'Pulmonology', icon: '🫁', description: 'Lungs and respiratory system' },
  { name: 'Urology', icon: '🩺', description: 'Urinary tract and male reproductive' },
  { name: 'Nephrology', icon: '🫘', description: 'Kidneys' },
  { name: 'Oncology', icon: '🎗️', description: 'Cancer treatment' },
];

function SpecializationsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const selectedSpec = searchParams.get('spec');
  
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [hospitals, setHospitals] = useState([]);

  useEffect(() => {
    if (selectedSpec) {
      fetchHospitals(selectedSpec);
    }
  }, [selectedSpec]);

  const fetchHospitals = async (specialization) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: 'ACTIVE',
        specialization,
        limit: '20',
      });

      const response = await fetch(`/api/hospitals?${params}`);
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

  const filteredSpecs = allSpecializations.filter((spec) =>
    spec.name.toLowerCase().includes(search.toLowerCase())
  );

  if (selectedSpec) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Button
              variant="ghost"
              icon={IoArrowBack}
              onClick={() => router.push('/user/specializations')}
              className="mb-4"
            >
              Back to Specializations
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">
              {selectedSpec} Specialists
            </h1>
            <p className="text-gray-500 mt-2">
              Hospitals with {selectedSpec} specialists near you
            </p>
          </div>

          {/* Hospitals Grid */}
          {loading ? (
            <PageLoader />
          ) : hospitals.length > 0 ? (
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
                        <div className="h-32 bg-gradient-to-r from-indigo-100 to-purple-100 flex items-center justify-center">
                          <FaHospital className="w-12 h-12 text-indigo-300" />
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-gray-900 mb-2">
                            {hospital.name}
                          </h3>
                          <p className="text-sm text-gray-500 flex items-center gap-1 mb-3">
                            <IoLocation className="w-4 h-4" />
                            {hospital.city}, {hospital.state}
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1 text-yellow-500">
                              <IoStar className="w-4 h-4 fill-current" />
                              <span className="text-sm font-medium">4.5</span>
                            </div>
                            <Badge variant="info">
                              {hospital._count?.doctors || 0} {selectedSpec} Doctors
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <FaHospital className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No Hospitals Found
              </h3>
              <p className="text-gray-500">
                No hospitals with {selectedSpec} specialists found in your area
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Browse by Specialization
          </h1>
          <p className="text-gray-500 mt-2">
            Find the right specialist for your health needs
          </p>
        </div>

        {/* Search */}
        <div className="max-w-xl mx-auto mb-8">
          <SearchBar
            placeholder="Search specializations..."
            value={search}
            onChange={setSearch}
            onClear={() => setSearch('')}
          />
        </div>

        {/* Specializations Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredSpecs.map((spec, index) => (
            <motion.div
              key={spec.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
            >
              <Link href={`/user/specializations?spec=${spec.name}`}>
                <Card hover className="h-full">
                  <CardContent className="p-6 text-center">
                    <span className="text-4xl mb-3 block">{spec.icon}</span>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {spec.name}
                    </h3>
                    <p className="text-sm text-gray-500">{spec.description}</p>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>

        {filteredSpecs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">
              No specializations found matching "{search}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SpecializationsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <SpecializationsContent />
    </Suspense>
  );
}