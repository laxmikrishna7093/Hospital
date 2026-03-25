// src/app/(doctor-admin)/doctor/calendar/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IoCalendar,
  IoChevronBack,
  IoChevronForward,
  IoCheckmarkCircle,
  IoCloseCircle,
} from 'react-icons/io5';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  parseISO,
} from 'date-fns';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import { PageLoader } from '@/components/ui/Spinner';
import { formatDateTime } from '@/lib/utils';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

export default function DoctorCalendarPage() {
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [consultations, setConsultations] = useState([]);
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [showUnavailableModal, setShowUnavailableModal] = useState(false);
  const [unavailableStartDate, setUnavailableStartDate] = useState(null);
  const [unavailableEndDate, setUnavailableEndDate] = useState(null);
  const [showDayDetails, setShowDayDetails] = useState(false);
  const [selectedDayConsultations, setSelectedDayConsultations] = useState([]);

  useEffect(() => {
    fetchCalendarData();
  }, [currentMonth]);

  const fetchCalendarData = async () => {
    setLoading(true);
    try {
      const startDate = startOfMonth(currentMonth);
      const endDate = endOfMonth(currentMonth);

      const params = new URLSearchParams({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      });

      const response = await fetch(`/api/consultations?${params}`);
      const data = await response.json();

      if (response.ok) {
        setConsultations(data.consultations);
      }

      // Fetch unavailable dates
      const doctorResponse = await fetch('/api/auth/me');
      const doctorData = await doctorResponse.json();

      if (doctorResponse.ok && doctorData.user.unavailableDates) {
        setUnavailableDates(doctorData.user.unavailableDates);
      }
    } catch (error) {
      console.error('Fetch calendar data error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkUnavailable = async () => {
    if (!unavailableStartDate || !unavailableEndDate) {
      toast.error('Please select start and end dates');
      return;
    }

    try {
      const response = await fetch('/api/doctor/unavailability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startDate: unavailableStartDate.toISOString(),
          endDate: unavailableEndDate.toISOString(),
        }),
      });

      if (!response.ok) throw new Error('Failed to update');

      toast.success('Marked as unavailable');
      setShowUnavailableModal(false);
      setUnavailableStartDate(null);
      setUnavailableEndDate(null);
      fetchCalendarData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDayClick = (day) => {
    setSelectedDate(day);
    const dayConsultations = consultations.filter((c) =>
      isSameDay(parseISO(c.dateTime), day)
    );
    setSelectedDayConsultations(dayConsultations);
    if (dayConsultations.length > 0) {
      setShowDayDetails(true);
    }
  };

  const isDateUnavailable = (date) => {
    return unavailableDates.some((range) => {
      const start = parseISO(range.startDate);
      const end = parseISO(range.endDate);
      return date >= start && date <= end;
    });
  };

  const renderHeader = () => {
    return (
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <IoChevronBack className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-semibold text-gray-900">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <IoChevronForward className="w-5 h-5" />
        </button>
      </div>
    );
  };

  const renderDays = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <div className="grid grid-cols-7 mb-2">
        {days.map((day) => (
          <div
            key={day}
            className="text-center text-sm font-medium text-gray-500 py-3"
          >
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const currentDay = day;
        const dayConsultations = consultations.filter((c) =>
          isSameDay(parseISO(c.dateTime), currentDay)
        );
        const isUnavailable = isDateUnavailable(currentDay);
        const isToday = isSameDay(currentDay, new Date());
        const isSelected = selectedDate && isSameDay(currentDay, selectedDate);

        days.push(
          <motion.div
            key={day.toISOString()}
            whileHover={{ scale: 1.02 }}
            onClick={() => handleDayClick(currentDay)}
            className={`min-h-28 p-2 border border-gray-100 cursor-pointer transition-all ${
              !isSameMonth(day, monthStart)
                ? 'bg-gray-50 text-gray-400'
                : isSelected
                ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-200'
                : isUnavailable
                ? 'bg-red-50'
                : 'hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span
                className={`text-sm font-medium ${
                  isToday
                    ? 'w-7 h-7 bg-blue-500 text-white rounded-full flex items-center justify-center'
                    : ''
                }`}
              >
                {format(day, 'd')}
              </span>
              {isUnavailable && (
                <IoCloseCircle className="w-4 h-4 text-red-500" />
              )}
            </div>

            {dayConsultations.length > 0 && (
              <div className="space-y-1 mt-1">
                {dayConsultations.slice(0, 3).map((c) => (
                  <div
                    key={c.id}
                    className={`text-xs p-1 rounded truncate ${
                      c.type === 'ONLINE'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {format(parseISO(c.dateTime), 'HH:mm')} {c.user?.name?.split(' ')[0]}
                  </div>
                ))}
                {dayConsultations.length > 3 && (
                  <div className="text-xs text-gray-500 font-medium">
                    +{dayConsultations.length - 3} more
                  </div>
                )}
              </div>
            )}
          </motion.div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div key={day.toISOString()} className="grid grid-cols-7">
          {days}
        </div>
      );
      days = [];
    }

    return <div className="border border-gray-200 rounded-xl overflow-hidden">{rows}</div>;
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Calendar</h1>
          <p className="text-gray-500 mt-1">View and manage your schedule</p>
        </div>
        <Button onClick={() => setShowUnavailableModal(true)}>
          Mark Unavailable
        </Button>
      </div>

      {/* Calendar */}
      <Card>
        <CardContent className="p-6">
          {renderHeader()}
          {renderDays()}
          {renderCells()}
        </CardContent>
      </Card>

      {/* Legend */}
      <div className="flex flex-wrap gap-6">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-100 rounded border border-blue-200"></div>
          <span className="text-sm text-gray-600">Online Consultation</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-100 rounded border border-green-200"></div>
          <span className="text-sm text-gray-600">In-Hospital Consultation</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-50 rounded border border-red-200"></div>
          <span className="text-sm text-gray-600">Unavailable</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-xs text-white font-medium">
              {format(new Date(), 'd')}
            </span>
          </div>
          <span className="text-sm text-gray-600">Today</span>
        </div>
      </div>

      {/* Mark Unavailable Modal */}
      <Modal
        isOpen={showUnavailableModal}
        onClose={() => {
          setShowUnavailableModal(false);
          setUnavailableStartDate(null);
          setUnavailableEndDate(null);
        }}
        title="Mark as Unavailable"
      >
        <div className="space-y-6">
          <p className="text-gray-600">
            Select the date range when you will be unavailable for consultations.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <DatePicker
                selected={unavailableStartDate}
                onChange={setUnavailableStartDate}
                className="input"
                dateFormat="dd/MM/yyyy"
                minDate={new Date()}
                placeholderText="Select start date"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date
              </label>
              <DatePicker
                selected={unavailableEndDate}
                onChange={setUnavailableEndDate}
                className="input"
                dateFormat="dd/MM/yyyy"
                minDate={unavailableStartDate || new Date()}
                placeholderText="Select end date"
              />
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> Any existing consultations during this period
              will need to be rescheduled. Patients will be notified automatically.
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setShowUnavailableModal(false);
                setUnavailableStartDate(null);
                setUnavailableEndDate(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleMarkUnavailable}>Mark Unavailable</Button>
          </div>
        </div>
      </Modal>

      {/* Day Details Modal */}
      <Modal
        isOpen={showDayDetails}
        onClose={() => {
          setShowDayDetails(false);
          setSelectedDayConsultations([]);
        }}
        title={selectedDate ? `Consultations - ${format(selectedDate, 'PPP')}` : ''}
        size="lg"
      >
        <div className="space-y-4">
          {selectedDayConsultations.length > 0 ? (
            selectedDayConsultations.map((consultation) => (
              <div
                key={consultation.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      consultation.type === 'ONLINE'
                        ? 'bg-blue-100'
                        : 'bg-green-100'
                    }`}
                  >
                    <span
                      className={`font-semibold ${
                        consultation.type === 'ONLINE'
                          ? 'text-blue-600'
                          : 'text-green-600'
                      }`}
                    >
                      {consultation.user?.name?.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {consultation.user?.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(parseISO(consultation.dateTime), 'h:mm a')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    variant={consultation.type === 'ONLINE' ? 'info' : 'success'}
                  >
                    {consultation.type}
                  </Badge>
                  <Badge
                    variant={
                      consultation.status === 'COMPLETED'
                        ? 'success'
                        : consultation.status === 'CONFIRMED'
                        ? 'info'
                        : 'warning'
                    }
                  >
                    {consultation.status}
                  </Badge>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <IoCalendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No consultations on this day</p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}