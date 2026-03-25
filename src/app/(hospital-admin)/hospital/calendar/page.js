'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IoChevronBack,
  IoChevronForward,
} from 'react-icons/io5';
import { FaUserMd } from 'react-icons/fa';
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
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import Card, { CardContent } from '@/components/ui/Card';
import { PageLoader } from '@/components/ui/Spinner';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

export default function HospitalCalendarPage() {
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [consultations, setConsultations] = useState([]);
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [showUnavailableModal, setShowUnavailableModal] = useState(false);
  const [unavailableStartDate, setUnavailableStartDate] = useState(null);
  const [unavailableEndDate, setUnavailableEndDate] = useState(null);
  const [affectedConsultations, setAffectedConsultations] = useState([]);

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (selectedDoctor) {
      fetchCalendarData();
    }
  }, [selectedDoctor, currentMonth]);

  const fetchDoctors = async () => {
    try {
      const response = await fetch('/api/doctors?limit=100');
      const data = await response.json();
      if (response.ok) {
        setDoctors(data.doctors);
        if (data.doctors.length > 0) {
          setSelectedDoctor(data.doctors[0].id);
        }
      }
    } catch (error) {
      console.error('Fetch doctors error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCalendarData = async () => {
    try {
      const startDate = startOfMonth(currentMonth);
      const endDate = endOfMonth(currentMonth);

      const params = new URLSearchParams({
        doctorId: selectedDoctor,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      });

      const [consultRes, doctorRes] = await Promise.all([
        fetch(`/api/consultations?${params}`),
        fetch(`/api/doctors/${selectedDoctor}`),
      ]);

      const consultData = await consultRes.json();
      const doctorData = await doctorRes.json();

      if (consultRes.ok) {
        setConsultations(consultData.consultations);
      }

      if (doctorRes.ok) {
        const raw = doctorData.doctor?.unavailableDates;
        console.log('unavailableDates from API:', raw);
        setUnavailableDates(Array.isArray(raw) ? raw : []);
      }
    } catch (error) {
      console.error('Fetch calendar data error:', error);
    }
  };

  // ✅ Normalize date to midnight local time for comparison
  const normDate = (d) => {
    const date = new Date(d);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  };

  const isDateUnavailable = (day) => {
    return unavailableDates.some((range) => {
      if (!range?.startDate || !range?.endDate) return false;
      const start = normDate(range.startDate);
      const end = normDate(range.endDate);
      const current = normDate(day);
      return current >= start && current <= end;
    });
  };

  const handleMarkUnavailable = async () => {
    if (!unavailableStartDate || !unavailableEndDate) {
      toast.error('Please select start and end dates');
      return;
    }

    try {
      const params = new URLSearchParams({
        doctorId: selectedDoctor,
        startDate: unavailableStartDate.toISOString(),
        endDate: unavailableEndDate.toISOString(),
        status: 'CONFIRMED,PENDING',
      });

      const response = await fetch(`/api/consultations?${params}`);
      const data = await response.json();

      if (data.consultations?.length > 0) {
        setAffectedConsultations(data.consultations);
      } else {
        await updateDoctorUnavailability();
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const updateDoctorUnavailability = async () => {
    try {
      const response = await fetch(
        `/api/doctors/${selectedDoctor}/unavailability`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            startDate: unavailableStartDate.toISOString(),
            endDate: unavailableEndDate.toISOString(),
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      toast.success('Doctor marked as unavailable');
      setShowUnavailableModal(false);
      setUnavailableStartDate(null);
      setUnavailableEndDate(null);
      setAffectedConsultations([]);
      fetchCalendarData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleRemoveUnavailability = async (range) => {
    try {
      const response = await fetch(
        `/api/doctors/${selectedDoctor}/unavailability`,
        {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            startDate: range.startDate,
            endDate: range.endDate,
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      toast.success('Unavailability removed');
      fetchCalendarData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const renderHeader = () => (
    <div className="flex items-center justify-between mb-6">
      <button
        onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
        className="p-2 hover:bg-gray-100 rounded-lg"
      >
        <IoChevronBack className="w-5 h-5" />
      </button>
      <h2 className="text-xl font-semibold">
        {format(currentMonth, 'MMMM yyyy')}
      </h2>
      <button
        onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
        className="p-2 hover:bg-gray-100 rounded-lg"
      >
        <IoChevronForward className="w-5 h-5" />
      </button>
    </div>
  );

  const renderDays = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <div className="grid grid-cols-7 mb-2">
        {days.map((day) => (
          <div
            key={day}
            className="text-center text-sm font-medium text-gray-500 py-2"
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

        // ✅ Fixed timezone-safe unavailability check
        const isUnavailable = isDateUnavailable(currentDay);

        days.push(
          <motion.div
            key={day.toISOString()}
            whileHover={{ scale: 1.02 }}
            onClick={() => setSelectedDate(currentDay)}
            className={`min-h-24 p-2 border border-gray-100 cursor-pointer transition-colors ${
              !isSameMonth(day, monthStart)
                ? 'bg-gray-50 text-gray-400'
                : isSameDay(day, selectedDate)
                ? 'bg-indigo-50 border-indigo-200'
                : isUnavailable
                ? 'bg-red-50 border-red-100'
                : 'hover:bg-gray-50'
            }`}
          >
            <span
              className={`text-sm font-medium ${
                isSameDay(day, new Date())
                  ? 'w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs'
                  : ''
              }`}
            >
              {format(day, 'd')}
            </span>
            {isUnavailable && (
              <div className="mt-1">
                <Badge variant="danger" className="text-xs">
                  Unavailable
                </Badge>
              </div>
            )}
            {dayConsultations.length > 0 && (
              <div className="mt-1 space-y-1">
                {dayConsultations.slice(0, 2).map((c) => (
                  <div
                    key={c.id}
                    className={`text-xs p-1 rounded truncate ${
                      c.type === 'ONLINE'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {format(parseISO(c.dateTime), 'HH:mm')} -{' '}
                    {c.user?.name}
                  </div>
                ))}
                {dayConsultations.length > 2 && (
                  <div className="text-xs text-gray-500">
                    +{dayConsultations.length - 2} more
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

    return <div>{rows}</div>;
  };

  // Selected date consultations panel
  const selectedDateConsultations = selectedDate
    ? consultations.filter((c) => isSameDay(parseISO(c.dateTime), selectedDate))
    : [];

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
          <p className="text-gray-500 mt-1">
            Manage doctor schedules and availability
          </p>
        </div>
        <Button onClick={() => setShowUnavailableModal(true)}>
          Mark Unavailable
        </Button>
      </div>

      {/* Doctor Selector */}
      <Card>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <FaUserMd className="w-5 h-5 text-green-600" />
              </div>
              <span className="font-medium">Select Doctor:</span>
            </div>
            <Select
              options={doctors.map((d) => ({
                value: d.id,
                label: `Dr. ${d.name}`,
              }))}
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              className="w-full md:w-64"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent>
              {renderHeader()}
              {renderDays()}
              {renderCells()}
            </CardContent>
          </Card>
        </div>

        {/* Right Panel */}
        <div className="space-y-4">
          {/* Selected Date Details */}
          {selectedDate && (
            <Card>
              <CardContent>
                <h3 className="font-semibold text-gray-900 mb-4">
                  {format(selectedDate, 'EEEE, MMMM d')}
                </h3>
                {isDateUnavailable(selectedDate) && (
                  <div className="mb-3 p-3 bg-red-50 rounded-lg border border-red-100">
                    <p className="text-sm text-red-600 font-medium">
                      Doctor is unavailable on this date
                    </p>
                  </div>
                )}
                {selectedDateConsultations.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No consultations on this date
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedDateConsultations.map((c) => (
                      <div
                        key={c.id}
                        className="p-3 bg-gray-50 rounded-lg border border-gray-100"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium text-sm">{c.user?.name}</p>
                          <Badge
                            variant={c.type === 'ONLINE' ? 'info' : 'success'}
                          >
                            {c.type}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500">
                          {format(parseISO(c.dateTime), 'hh:mm aa')}
                        </p>
                        <Badge
                          variant={
                            c.status === 'CONFIRMED'
                              ? 'info'
                              : c.status === 'COMPLETED'
                              ? 'success'
                              : c.status === 'CANCELLED'
                              ? 'danger'
                              : 'warning'
                          }
                          className="mt-2"
                        >
                          {c.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Unavailable Ranges */}
          {unavailableDates.length > 0 && (
            <Card>
              <CardContent>
                <h3 className="font-semibold text-gray-900 mb-4">
                  Unavailable Periods
                </h3>
                <div className="space-y-2">
                  {unavailableDates.map((range, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100"
                    >
                      <div>
                        <p className="text-sm font-medium text-red-700">
                          {format(new Date(range.startDate), 'MMM d')} —{' '}
                          {format(new Date(range.endDate), 'MMM d, yyyy')}
                        </p>
                      </div>
                      <button
                        onClick={() => handleRemoveUnavailability(range)}
                        className="p-1 hover:bg-red-100 rounded text-red-500"
                        title="Remove"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-100 rounded"></div>
          <span className="text-sm text-gray-600">Online Consultation</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-100 rounded"></div>
          <span className="text-sm text-gray-600">In-Hospital Consultation</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-50 border border-red-100 rounded"></div>
          <span className="text-sm text-gray-600">Unavailable</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-indigo-50 border border-indigo-200 rounded"></div>
          <span className="text-sm text-gray-600">Selected Date</span>
        </div>
      </div>

      {/* Mark Unavailable Modal */}
      <Modal
        isOpen={showUnavailableModal}
        onClose={() => {
          setShowUnavailableModal(false);
          setUnavailableStartDate(null);
          setUnavailableEndDate(null);
          setAffectedConsultations([]);
        }}
        title="Mark Doctor Unavailable"
      >
        <div className="space-y-6">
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
              />
            </div>
          </div>

          {affectedConsultations.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800 font-medium mb-2">
                ⚠️ {affectedConsultations.length} consultation(s) will be affected:
              </p>
              <ul className="space-y-2 max-h-40 overflow-y-auto">
                {affectedConsultations.map((c) => (
                  <li key={c.id} className="text-sm text-yellow-700">
                    {c.user?.name} —{' '}
                    {format(parseISO(c.dateTime), 'PPP p')}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setShowUnavailableModal(false);
                setUnavailableStartDate(null);
                setUnavailableEndDate(null);
                setAffectedConsultations([]);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleMarkUnavailable}>
              {affectedConsultations.length > 0
                ? 'Proceed & Notify Patients'
                : 'Mark Unavailable'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
