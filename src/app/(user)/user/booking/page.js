// src/app/(user)/user/booking/page.js
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  IoCalendar,
  IoTime,
  IoPerson,
  IoAdd,
  IoCheckmarkCircle,
} from 'react-icons/io5';
import { FaHospital, FaUserMd } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Card, { CardContent } from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import { PageLoader } from '@/components/ui/Spinner';
import { formatCurrency } from '@/lib/utils';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

// Convert "09:30 AM" → { hours, minutes }
const parseTimeSlot = (slot) => {
  const [time, period] = slot.split(' ');
  let [hours, minutes] = time.split(':').map(Number);
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return { hours, minutes };
};

// Build ISO datetime from date + "09:30 AM"
const buildDateTime = (date, timeSlot) => {
  const dt = new Date(date);
  const { hours, minutes } = parseTimeSlot(timeSlot);
  dt.setHours(hours, minutes, 0, 0);
  return dt.toISOString();
};

function BookingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const hospitalId = searchParams.get('hospitalId');
  const doctorId = searchParams.get('doctorId');
  const defaultType = searchParams.get('type') || 'OFFLINE';

  const [loading, setLoading] = useState(true);
  const [hospital, setHospital] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [user, setUser] = useState(null);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [bookingData, setBookingData] = useState({
    patientType: 'self',
    familyMemberId: '',
    consultationType: defaultType,
    date: null,
    time: '',
    description: '',
  });

  const [showAddFamilyModal, setShowAddFamilyModal] = useState(false);
  const [newFamilyMember, setNewFamilyMember] = useState({
    name: '',
    relation: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
  });

  const timeSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '12:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
    '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM',
  ];

  useEffect(() => {
    fetchData();
  }, [hospitalId, doctorId]);

  // Fetch booked slots whenever date changes
  useEffect(() => {
    if (bookingData.date && doctorId) {
      fetchBookedSlots(bookingData.date);
    }
  }, [bookingData.date, doctorId]);

  const fetchData = async () => {
    try {
      const [hospitalRes, userRes] = await Promise.all([
        fetch(`/api/hospitals/${hospitalId}`),
        fetch('/api/auth/me'),
      ]);

      const hospitalData = await hospitalRes.json();
      const userData = await userRes.json();

      if (hospitalRes.ok) {
        setHospital(hospitalData.hospital);
        const selectedDoctor = hospitalData.hospital.doctors?.find(
          (d) => d.id === doctorId
        );
        setDoctor(selectedDoctor);
      }

      if (userRes.ok) {
        setUser(userData.user);
        setFamilyMembers(userData.user.familyMembers || []);
      }
    } catch (error) {
      toast.error('Failed to load booking data');
      router.push('/user/hospitals');
    } finally {
      setLoading(false);
    }
  };

  const fetchBookedSlots = async (date) => {
    setLoadingSlots(true);
    try {
      const dateStr = new Date(date).toISOString().split('T')[0];
      const res = await fetch(
        `/api/consultations/booked-slots?doctorId=${doctorId}&date=${dateStr}`
      );
      const data = await res.json();
      setBookedSlots(data.bookedSlots || []);
    } catch (err) {
      console.error('Failed to fetch booked slots:', err);
    } finally {
      setLoadingSlots(false);
    }
  };

  const isSlotBooked = (slot) => {
    if (!bookingData.date) return false;
    const slotISO = buildDateTime(bookingData.date, slot);
    return bookedSlots.some(
      (b) => new Date(b).getTime() === new Date(slotISO).getTime()
    );
  };

  const handleAddFamilyMember = async () => {
    try {
      const response = await fetch('/api/users/family-members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFamilyMember),
      });

      if (!response.ok) throw new Error('Failed to add family member');

      const data = await response.json();
      setFamilyMembers([...familyMembers, data.familyMember]);
      setShowAddFamilyModal(false);
      setNewFamilyMember({ name: '', relation: '', phone: '', dateOfBirth: '', gender: '' });
      toast.success('Family member added');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleBooking = async () => {
    if (!bookingData.date || !bookingData.time) {
      toast.error('Please select date and time');
      return;
    }

    setIsSubmitting(true);
    try {
      // ✅ Build correct ISO datetime using local time
      const dateTimeISO = buildDateTime(bookingData.date, bookingData.time);

      const consultationResponse = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hospitalId,
          doctorId,
          familyMemberId:
            bookingData.patientType === 'family'
              ? bookingData.familyMemberId
              : null,
          type: bookingData.consultationType,
          dateTime: dateTimeISO,
          description: bookingData.description,
        }),
      });

      const consultationData = await consultationResponse.json();

      if (!consultationResponse.ok) {
        throw new Error(consultationData.message || 'Failed to create consultation');
      }

      // Create Razorpay order
      const paymentResponse = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consultationId: consultationData.consultation.id,
          amount: doctor.consultationFee,
        }),
      });

      const paymentData = await paymentResponse.json();

      if (!paymentResponse.ok) {
        throw new Error(paymentData.message || 'Failed to create payment order');
      }

      // ✅ Load Razorpay script if not already loaded
      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = resolve;
          script.onerror = reject;
          document.body.appendChild(script);
        });
      }

      const options = {
        key: paymentData.key,
        amount: paymentData.amount,
        currency: paymentData.currency,
        name: 'MediCare',
        description: `Consultation with Dr. ${doctor.name}`,
        order_id: paymentData.orderId,
        handler: async function (response) {
          const verifyResponse = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...response,
              consultationId: consultationData.consultation.id,
            }),
          });

          if (verifyResponse.ok) {
            toast.success('Booking confirmed! 🎉');
            router.push('/user/profile?tab=consultations');
          } else {
            toast.error('Payment verification failed');
          }
        },
        modal: {
          ondismiss: () => {
            toast.error('Payment cancelled');
            setIsSubmitting(false);
          },
        },
        prefill: {
          name: user?.name,
          email: user?.email,
          contact: user?.phone,
        },
        theme: { color: '#6366f1' },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Book Appointment</h1>
          <p className="text-gray-500 mt-2">
            Complete the booking process for your consultation
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  step >= s
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {step > s ? <IoCheckmarkCircle className="w-6 h-6" /> : s}
              </div>
              {s < 3 && (
                <div
                  className={`w-20 h-1 ${step > s ? 'bg-indigo-600' : 'bg-gray-200'}`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-6">

                {/* Step 1: Select Patient */}
                {step === 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                  >
                    <h2 className="text-xl font-semibold text-gray-900">
                      Select Patient
                    </h2>

                    <div className="space-y-4">
                      <label
                        className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                          bookingData.patientType === 'self'
                            ? 'border-indigo-500 bg-indigo-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="patientType"
                          value="self"
                          checked={bookingData.patientType === 'self'}
                          onChange={(e) =>
                            setBookingData({ ...bookingData, patientType: e.target.value })
                          }
                          className="hidden"
                        />
                        <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                          <IoPerson className="w-6 h-6 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">Myself</p>
                          <p className="text-sm text-gray-500">{user?.name}</p>
                        </div>
                      </label>

                      {familyMembers.map((member) => (
                        <label
                          key={member.id}
                          className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                            bookingData.patientType === 'family' &&
                            bookingData.familyMemberId === member.id
                              ? 'border-indigo-500 bg-indigo-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name="patientType"
                            value="family"
                            checked={
                              bookingData.patientType === 'family' &&
                              bookingData.familyMemberId === member.id
                            }
                            onChange={() =>
                              setBookingData({
                                ...bookingData,
                                patientType: 'family',
                                familyMemberId: member.id,
                              })
                            }
                            className="hidden"
                          />
                          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                            <span className="text-green-600 font-semibold">
                              {member.name.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{member.name}</p>
                            <p className="text-sm text-gray-500">{member.relation}</p>
                          </div>
                        </label>
                      ))}

                      <button
                        onClick={() => setShowAddFamilyModal(true)}
                        className="flex items-center gap-3 w-full p-4 rounded-xl border-2 border-dashed border-gray-300 hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
                      >
                        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                          <IoAdd className="w-6 h-6 text-gray-400" />
                        </div>
                        <span className="text-gray-600">Add Family Member</span>
                      </button>
                    </div>

                    <div className="flex justify-end">
                      <Button onClick={() => setStep(2)}>Continue</Button>
                    </div>
                  </motion.div>
                )}

                {/* Step 2: Select Date & Time */}
                {step === 2 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                  >
                    <h2 className="text-xl font-semibold text-gray-900">
                      Select Date & Time
                    </h2>

                    {/* Consultation Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Consultation Type
                      </label>
                      <div className="flex gap-4">
                        <label
                          className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                            bookingData.consultationType === 'OFFLINE'
                              ? 'border-indigo-500 bg-indigo-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name="consultationType"
                            value="OFFLINE"
                            checked={bookingData.consultationType === 'OFFLINE'}
                            onChange={(e) =>
                              setBookingData({ ...bookingData, consultationType: e.target.value })
                            }
                            className="hidden"
                          />
                          <FaHospital className="w-5 h-5" />
                          <span>In-Hospital</span>
                        </label>
                        {hospital?.onlineConsultation && (
                          <label
                            className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                              bookingData.consultationType === 'ONLINE'
                                ? 'border-indigo-500 bg-indigo-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name="consultationType"
                              value="ONLINE"
                              checked={bookingData.consultationType === 'ONLINE'}
                              onChange={(e) =>
                                setBookingData({ ...bookingData, consultationType: e.target.value })
                              }
                              className="hidden"
                            />
                            <IoCalendar className="w-5 h-5" />
                            <span>Online</span>
                          </label>
                        )}
                      </div>
                    </div>

                    {/* Date Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Date
                      </label>
                      <DatePicker
                        selected={bookingData.date}
                        onChange={(date) => {
                          setBookingData({ ...bookingData, date, time: '' });
                        }}
                        minDate={new Date()}
                        inline
                        className="!w-full"
                      />
                    </div>

                    {/* Time Slots */}
                    {bookingData.date && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Select Time
                          {loadingSlots && (
                            <span className="ml-2 text-xs text-gray-400">
                              Loading availability...
                            </span>
                          )}
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                          {timeSlots.map((slot) => {
                            const booked = isSlotBooked(slot);
                            return (
                              <button
                                key={slot}
                                disabled={booked}
                                onClick={() =>
                                  !booked &&
                                  setBookingData({ ...bookingData, time: slot })
                                }
                                className={`p-2 rounded-lg text-sm font-medium transition-colors ${
                                  booked
                                    ? 'bg-red-50 text-red-300 cursor-not-allowed line-through'
                                    : bookingData.time === slot
                                    ? 'bg-indigo-500 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                              >
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                        {/* Legend */}
                        <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <span className="w-3 h-3 rounded bg-indigo-500 inline-block" />
                            Selected
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-3 h-3 rounded bg-red-50 border border-red-200 inline-block" />
                            Booked
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-3 h-3 rounded bg-gray-100 inline-block" />
                            Available
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex justify-between">
                      <Button variant="secondary" onClick={() => setStep(1)}>
                        Back
                      </Button>
                      <Button
                        onClick={() => {
                          if (!bookingData.date || !bookingData.time) {
                            toast.error('Please select date and time');
                            return;
                          }
                          setStep(3);
                        }}
                      >
                        Continue
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* Step 3: Confirm & Pay */}
                {step === 3 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                  >
                    <h2 className="text-xl font-semibold text-gray-900">
                      Confirm & Pay
                    </h2>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description (Optional)
                      </label>
                      <textarea
                        value={bookingData.description}
                        onChange={(e) =>
                          setBookingData({ ...bookingData, description: e.target.value })
                        }
                        rows={4}
                        className="input"
                        placeholder="Describe your symptoms or reason for consultation..."
                      />
                    </div>

                    {/* Summary */}
                    <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                      <h3 className="font-semibold text-gray-900">Booking Summary</h3>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Patient</span>
                        <span className="font-medium">
                          {bookingData.patientType === 'self'
                            ? user?.name
                            : familyMembers.find(
                                (m) => m.id === bookingData.familyMemberId
                              )?.name}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Hospital</span>
                        <span className="font-medium">{hospital?.name}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Doctor</span>
                        <span className="font-medium">Dr. {doctor?.name}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Date</span>
                        <span className="font-medium">
                          {bookingData.date?.toLocaleDateString('en-IN', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Time</span>
                        <span className="font-medium">{bookingData.time}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Type</span>
                        <span className="font-medium">{bookingData.consultationType}</span>
                      </div>
                      <div className="border-t border-gray-200 pt-3 flex justify-between">
                        <span className="font-semibold">Total Amount</span>
                        <span className="font-bold text-lg text-indigo-600">
                          {formatCurrency(doctor?.consultationFee || 0)}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between">
                      <Button variant="secondary" onClick={() => setStep(2)}>
                        Back
                      </Button>
                      <Button onClick={handleBooking} isLoading={isSubmitting}>
                        Pay & Book
                      </Button>
                    </div>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div>
            <Card className="sticky top-4">
              <CardContent className="p-4">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-r from-green-500 to-teal-500 flex items-center justify-center">
                    <FaUserMd className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Dr. {doctor?.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {doctor?.specializations?.join(', ')}
                    </p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Experience</span>
                    <span className="font-medium">{doctor?.experience} years</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Consultation Fee</span>
                    <span className="font-medium text-indigo-600">
                      {formatCurrency(doctor?.consultationFee || 0)}
                    </span>
                  </div>
                </div>
                <div className="border-t border-gray-100 mt-4 pt-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <FaHospital className="w-4 h-4" />
                    {hospital?.name}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Add Family Member Modal */}
      <Modal
        isOpen={showAddFamilyModal}
        onClose={() => setShowAddFamilyModal(false)}
        title="Add Family Member"
      >
        <div className="space-y-4">
          <Input
            label="Name"
            value={newFamilyMember.name}
            onChange={(e) =>
              setNewFamilyMember({ ...newFamilyMember, name: e.target.value })
            }
          />
          <Select
            label="Relation"
            options={[
              { value: 'Spouse', label: 'Spouse' },
              { value: 'Child', label: 'Child' },
              { value: 'Parent', label: 'Parent' },
              { value: 'Sibling', label: 'Sibling' },
              { value: 'Other', label: 'Other' },
            ]}
            value={newFamilyMember.relation}
            onChange={(e) =>
              setNewFamilyMember({ ...newFamilyMember, relation: e.target.value })
            }
          />
          <Input
            label="Phone"
            value={newFamilyMember.phone}
            onChange={(e) =>
              setNewFamilyMember({ ...newFamilyMember, phone: e.target.value })
            }
          />
          <Select
            label="Gender"
            options={[
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
              { value: 'other', label: 'Other' },
            ]}
            value={newFamilyMember.gender}
            onChange={(e) =>
              setNewFamilyMember({ ...newFamilyMember, gender: e.target.value })
            }
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" onClick={() => setShowAddFamilyModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddFamilyMember}>Add Member</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function UserBookingPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <BookingContent />
    </Suspense>
  );
}
