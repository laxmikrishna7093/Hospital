// src/app/(user)/user/emergency/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IoAlertCircle,
  IoLocation,
  IoCall,
  IoWarning,
  IoCheckmarkCircle,
} from 'react-icons/io5';
import { FaHospital, FaAmbulance } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { PageLoader } from '@/components/ui/Spinner';

export default function EmergencyPage() {
  const [loading, setLoading] = useState(true);
  const [hospitals, setHospitals] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [alertSending, setAlertSending] = useState(false);
  const [alertSent, setAlertSent] = useState(false);

  useEffect(() => {
    getUserLocation();
  }, []);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          fetchNearbyHospitals(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.error('Location error:', error);
          toast.error('Please enable location services for emergency features');
          fetchNearbyHospitals();
        }
      );
    } else {
      fetchNearbyHospitals();
    }
  };

  const fetchNearbyHospitals = async (lat, lng) => {
    try {
      const params = new URLSearchParams({
        status: 'ACTIVE',
        emergencyService: 'true',
        limit: '10',
      });

      if (lat && lng) {
        params.append('lat', lat);
        params.append('lng', lng);
      }

      const response = await fetch(`/api/hospitals?${params}`);
      const data = await response.json();

      if (response.ok) {
        setHospitals(data.hospitals);
      }
    } catch (error) {
      toast.error('Failed to fetch hospitals');
    } finally {
      setLoading(false);
    }
  };

  const handleAlertClick = (hospital) => {
    setSelectedHospital(hospital);
    setShowAlertModal(true);
  };

  const handleSendAlert = async () => {
    if (!selectedHospital) return;

    setAlertSending(true);
    try {
      // Get current location
      let location = userLocation;
      if (!location && navigator.geolocation) {
        const position = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
          });
        });
        location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserLocation(location);
      }

      if (!location) {
        throw new Error('Unable to get your location. Please enable location services.');
      }

      // Get address from coordinates (reverse geocoding)
      let address = '';
      try {
        const geocodeResponse = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${location.lat},${location.lng}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
        );
        const geocodeData = await geocodeResponse.json();
        if (geocodeData.results && geocodeData.results[0]) {
          address = geocodeData.results[0].formatted_address;
        }
      } catch (error) {
        console.error('Geocoding error:', error);
      }

      const response = await fetch('/api/emergency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hospitalId: selectedHospital.id,
          latitude: location.lat,
          longitude: location.lng,
          address: address,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send alert');
      }

      setAlertSent(true);
      toast.success('Emergency alert sent! Help is on the way.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setAlertSending(false);
    }
  };

  const resetAlert = () => {
    setShowAlertModal(false);
    setSelectedHospital(null);
    setAlertSent(false);
  };

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-red-600 to-orange-500 py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-20 h-20 mx-auto mb-6 bg-white rounded-full flex items-center justify-center"
          >
            <FaAmbulance className="w-10 h-10 text-red-600" />
          </motion.div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Emergency Services
          </h1>
          <p className="text-red-100 text-lg max-w-2xl mx-auto">
            Select a hospital below to send an emergency alert. Help will be dispatched immediately.
          </p>
        </div>
      </div>

      {/* Warning Notice */}
      <div className="max-w-4xl mx-auto px-4 -mt-6">
        <Card className="border-l-4 border-l-yellow-500 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <IoWarning className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-yellow-800">Important Notice</h3>
                <p className="text-yellow-700 text-sm mt-1">
                  This emergency alert system is for genuine medical emergencies only.
                  Misuse of this service for non-emergency purposes or testing may result
                  in legal action. By using this service, you confirm that this is a
                  genuine emergency.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Hospitals List */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Hospitals with Emergency Services Near You
        </h2>

        {hospitals.length > 0 ? (
          <div className="space-y-4">
            {hospitals.map((hospital, index) => (
              <motion.div
                key={hospital.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                          <FaHospital className="w-7 h-7 text-red-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {hospital.name}
                          </h3>
                          <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                            <IoLocation className="w-4 h-4" />
                            {hospital.address}, {hospital.city}
                          </p>
                          <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                            <IoCall className="w-4 h-4" />
                            {hospital.phone}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="danger">24/7 Emergency</Badge>
                            <Badge variant="success">
                              {hospital.type.replace('_', ' ')}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Button
                          variant="danger"
                          icon={IoAlertCircle}
                          onClick={() => handleAlertClick(hospital)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Alert Hospital
                        </Button>
                        <a
                          href={`tel:${hospital.phone}`}
                          className="btn btn-secondary text-center"
                        >
                          <IoCall className="w-4 h-4 mr-2" />
                          Call Now
                        </a>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <FaHospital className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No Emergency Hospitals Found
              </h3>
              <p className="text-gray-500">
                We couldn't find hospitals with emergency services near your location.
                Please call emergency services directly.
              </p>
              <a
                href="tel:108"
                className="btn btn-danger mt-4 inline-flex items-center"
              >
                <IoCall className="w-5 h-5 mr-2" />
                Call 108 (Ambulance)
              </a>
            </CardContent>
          </Card>
        )}

        {/* Emergency Numbers */}
        <Card className="mt-8">
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">
              Emergency Helpline Numbers
            </h3>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <a
                href="tel:108"
                className="p-4 bg-red-50 rounded-xl text-center hover:bg-red-100 transition-colors"
              >
                <p className="text-2xl font-bold text-red-600">108</p>
                <p className="text-sm text-gray-600">Ambulance</p>
              </a>
              <a
                href="tel:100"
                className="p-4 bg-blue-50 rounded-xl text-center hover:bg-blue-100 transition-colors"
              >
                <p className="text-2xl font-bold text-blue-600">100</p>
                <p className="text-sm text-gray-600">Police</p>
              </a>
              <a
                href="tel:101"
                className="p-4 bg-orange-50 rounded-xl text-center hover:bg-orange-100 transition-colors"
              >
                <p className="text-2xl font-bold text-orange-600">101</p>
                <p className="text-sm text-gray-600">Fire</p>
              </a>
              <a
                href="tel:112"
                className="p-4 bg-purple-50 rounded-xl text-center hover:bg-purple-100 transition-colors"
              >
                <p className="text-2xl font-bold text-purple-600">112</p>
                <p className="text-sm text-gray-600">Emergency</p>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alert Confirmation Modal */}
      <Modal
        isOpen={showAlertModal}
        onClose={resetAlert}
        title={alertSent ? 'Alert Sent Successfully' : 'Confirm Emergency Alert'}
        size="md"
      >
        {alertSent ? (
          <div className="text-center py-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center"
            >
              <IoCheckmarkCircle className="w-12 h-12 text-green-600" />
            </motion.div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Help is on the way!
            </h3>
            <p className="text-gray-600 mb-4">
              Your emergency alert has been sent to {selectedHospital?.name}.
              Please stay calm and wait for assistance.
            </p>
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <p className="text-sm text-gray-500">Hospital Contact</p>
              <a
                href={`tel:${selectedHospital?.phone}`}
                className="text-lg font-semibold text-indigo-600"
              >
                {selectedHospital?.phone}
              </a>
            </div>
            <Button onClick={resetAlert} className="w-full">
              Close
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 bg-red-50 rounded-xl">
              <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <FaHospital className="w-7 h-7 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  {selectedHospital?.name}
                </h3>
                <p className="text-sm text-gray-500">{selectedHospital?.address}</p>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <IoWarning className="w-6 h-6 text-yellow-600 flex-shrink-0" />
                <div className="text-sm text-yellow-800">
                  <p className="font-semibold mb-1">Legal Notice</p>
                  <p>
                    By sending this alert, you confirm that this is a genuine medical
                    emergency. False alerts may result in legal consequences including
                    appearance in court of law.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm text-gray-500 mb-1">Your location will be shared:</p>
              <p className="font-medium text-gray-900">
                {userLocation
                  ? `Lat: ${userLocation.lat.toFixed(6)}, Lng: ${userLocation.lng.toFixed(6)}`
                  : 'Location will be fetched when you send alert'}
              </p>
            </div>

            <div className="flex gap-3">
              <Button variant="secondary" onClick={resetAlert} className="flex-1">
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleSendAlert}
                isLoading={alertSending}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                Send Emergency Alert
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}