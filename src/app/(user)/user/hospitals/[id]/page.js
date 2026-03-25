// src/app/(user)/user/hospitals/[id]/page.js
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  IoLocation,
  IoCall,
  IoMail,
  IoGlobe,
  IoTime,
  IoStar,
  IoChevronBack,
  IoVideocam,
  IoCalendar,
} from 'react-icons/io5';
import { FaHospital, FaUserMd } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { PageLoader } from '@/components/ui/Spinner';
import { formatCurrency } from '@/lib/utils';

const formatTimings = (timings) => {
  if (!timings) return 'Open 24/7';
  if (timings.is24x7) return 'Open 24/7';
  if (timings.open && timings.close) return `${timings.open} - ${timings.close}`;
  return 'Open 24/7';
};

export default function HospitalDetailsPage() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [hospital, setHospital] = useState(null);

  useEffect(() => {
    if (id) fetchHospital();
  }, [id]);

  const fetchHospital = async () => {
    try {
      const response = await fetch(`/api/hospitals/${id}`);
      const data = await response.json();

      if (response.ok) {
        setHospital(data.hospital);
      } else {
        toast.error('Hospital not found');
        router.push('/user/hospitals');
      }
    } catch (error) {
      toast.error('Failed to fetch hospital details');
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = (doctor) => {
    router.push(`/user/booking?hospitalId=${id}&doctorId=${doctor.id}`);
  };

  if (loading) return <PageLoader />;
  if (!hospital) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <Button
            variant="ghost"
            icon={IoChevronBack}
            onClick={() => router.back()}
            className="text-white hover:bg-white/10 mb-6"
          >
            Back to Hospitals
          </Button>

          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center flex-shrink-0">
              <FaHospital className="w-12 h-12 text-indigo-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                {hospital.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-white/80">
                <Badge
                  variant={hospital.type === 'MULTI_SPECIALITY' ? 'info' : 'success'}
                  className="bg-white/20 border-none"
                >
                  {hospital.type.replace('_', ' ')}
                </Badge>
                {hospital.emergencyService && (
                  <Badge variant="danger" className="bg-red-500 border-none">
                    24/7 Emergency
                  </Badge>
                )}
                {hospital.onlineConsultation && (
                  <Badge variant="info" className="bg-blue-500 border-none">
                    Online Consultation
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-4 mt-4 text-white">
                <div className="flex items-center gap-1">
                  <IoStar className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">4.5</span>
                  <span className="text-white/60">(120 reviews)</span>
                </div>
                <div className="flex items-center gap-1">
                  <FaUserMd className="w-5 h-5" />
                  <span>{hospital.doctors?.length || 0} Doctors</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            {hospital.description && (
              <Card>
                <CardHeader>
                  <h2 className="text-xl font-semibold text-gray-900">About</h2>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{hospital.description}</p>
                </CardContent>
              </Card>
            )}

            {/* Facilities */}
            {hospital.facilities && hospital.facilities.length > 0 && (
              <Card>
                <CardHeader>
                  <h2 className="text-xl font-semibold text-gray-900">Facilities</h2>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {hospital.facilities.map((facility) => (
                      <Badge key={facility} variant="default">
                        {facility}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Doctors */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-gray-900">
                  Our Doctors ({hospital.doctors?.length || 0})
                </h2>
              </CardHeader>
              <CardContent>
                {hospital.doctors && hospital.doctors.length > 0 ? (
                  <div className="space-y-4">
                    {hospital.doctors.map((doctor, index) => (
                      <motion.div
                        key={doctor.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-50 rounded-xl gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-xl bg-gradient-to-r from-green-500 to-teal-500 flex items-center justify-center">
                            <FaUserMd className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              Dr. {doctor.name}
                            </h3>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {doctor.specializations?.map((spec) => (
                                <Badge key={spec} variant="info" className="text-xs">
                                  {spec}
                                </Badge>
                              ))}
                            </div>
                            <p className="text-sm text-gray-500 mt-1">
                              {doctor.experience} years experience •{' '}
                              {doctor.qualification}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-lg font-bold text-gray-900">
                              {formatCurrency(doctor.consultationFee)}
                            </p>
                            <p className="text-xs text-gray-500">Consultation Fee</p>
                          </div>
                          <Button onClick={() => handleBookNow(doctor)}>
                            Book Now
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FaUserMd className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No doctors available</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Info */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900">
                  Contact Information
                </h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <IoLocation className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Address</p>
                    <p className="text-gray-600 text-sm">
                      {hospital.address}
                      <br />
                      {hospital.city}, {hospital.district}, {hospital.state} -{' '}
                      {hospital.pincode}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <IoCall className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900">Phone</p>
                    <a
                      href={`tel:${hospital.phone}`}
                      className="text-indigo-600 text-sm hover:underline"
                    >
                      {hospital.phone}
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <IoMail className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900">Email</p>
                    <a
                      href={`mailto:${hospital.email}`}
                      className="text-indigo-600 text-sm hover:underline"
                    >
                      {hospital.email}
                    </a>
                  </div>
                </div>
                {hospital.website && (
                  <div className="flex items-center gap-3">
                    <IoGlobe className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900">Website</p>
                      <a
                        href={hospital.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 text-sm hover:underline"
                      >
                        {hospital.website}
                      </a>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <IoTime className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900">Timings</p>
                    <p className="text-gray-600 text-sm">
                      {formatTimings(hospital.timings)} {/* ✅ fixed */}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Map */}
            {hospital.locationLink && (
              <Card>
                <CardContent className="p-0">
                  <div className="h-48 bg-gray-200 rounded-xl overflow-hidden">
                    <iframe
                      src={`https://maps.google.com/maps?q=${hospital.latitude},${hospital.longitude}&z=15&output=embed`}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                    ></iframe>
                  </div>
                  <div className="p-4">
                    <a
                      href={hospital.locationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary w-full"
                    >
                      Get Directions
                    </a>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            <Card>
              <CardContent className="space-y-3">
                <Button
                  className="w-full"
                  icon={IoCalendar}
                  onClick={() => router.push(`/user/booking?hospitalId=${id}`)}
                >
                  Book Appointment
                </Button>
                {hospital.onlineConsultation && (
                  <Button
                    variant="secondary"
                    className="w-full"
                    icon={IoVideocam}
                    onClick={() =>
                      router.push(`/user/booking?hospitalId=${id}&type=ONLINE`)
                    }
                  >
                    Online Consultation
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
