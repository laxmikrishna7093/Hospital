// src/app/(hospital-admin)/hospital/consultations/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IoSearch,
  IoCheckmarkCircle,
  IoRefresh,
  IoCalendar,
  IoFilter,
} from 'react-icons/io5';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import Table, {
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
} from '@/components/ui/Table';
import Pagination from '@/components/ui/Pagination';
import Badge from '@/components/ui/Badge';
import SearchBar from '@/components/ui/SearchBar';
import { PageLoader } from '@/components/ui/Spinner';
import { formatDateTime } from '@/lib/utils';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const statusOptions = [
  { value: '', label: 'All Status' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'RESCHEDULED', label: 'Rescheduled' },
];

export default function HospitalConsultationsPage() {
  const [loading, setLoading] = useState(true);
  const [consultations, setConsultations] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [newDateTime, setNewDateTime] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchConsultations();
  }, [pagination.page, search, statusFilter, startDate, endDate]);

  const fetchConsultations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        search,
        status: statusFilter,
      });

      if (startDate) params.append('startDate', startDate.toISOString());
      if (endDate) params.append('endDate', endDate.toISOString());

      const response = await fetch(`/api/consultations?${params}`);
      const data = await response.json();

      if (response.ok) {
        setConsultations(data.consultations);
        setPagination((prev) => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages,
        }));
      }
    } catch (error) {
      toast.error('Failed to fetch consultations');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (consultationId) => {
    try {
      const response = await fetch(`/api/consultations/${consultationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'COMPLETED' }),
      });

      if (!response.ok) throw new Error('Failed to update');

      toast.success('Consultation marked as completed');
      fetchConsultations();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleReschedule = async () => {
    if (!newDateTime) {
      toast.error('Please select a new date and time');
      return;
    }

    try {
      const response = await fetch(
        `/api/consultations/${selectedConsultation.id}/reschedule`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ newDateTime: newDateTime.toISOString() }),
        }
      );

      if (!response.ok) throw new Error('Failed to reschedule');

      toast.success('Consultation rescheduled successfully');
      setShowRescheduleModal(false);
      setSelectedConsultation(null);
      setNewDateTime(null);
      fetchConsultations();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      PENDING: 'warning',
      CONFIRMED: 'info',
      COMPLETED: 'success',
      CANCELLED: 'danger',
      RESCHEDULED: 'warning',
    };
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  if (loading && consultations.length === 0) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Consultations</h1>
        <p className="text-gray-500 mt-1">Manage patient consultations</p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <SearchBar
              placeholder="Search by patient name or ID..."
              value={search}
              onChange={setSearch}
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
              <Select
                placeholder="Status"
                options={statusOptions}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              />
              <div>
                <DatePicker
                  selected={startDate}
                  onChange={setStartDate}
                  placeholderText="Start Date"
                  className="input"
                  dateFormat="dd/MM/yyyy"
                />
              </div>
              <div>
                <DatePicker
                  selected={endDate}
                  onChange={setEndDate}
                  placeholderText="End Date"
                  className="input"
                  dateFormat="dd/MM/yyyy"
                />
              </div>
              <Button
                variant="secondary"
                onClick={() => {
                  setStatusFilter('');
                  setStartDate(null);
                  setEndDate(null);
                }}
              >
                Clear Filters
              </Button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Consultations Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <Table>
          <TableHead>
            <tr>
              <TableHeader>S.No</TableHeader>
              <TableHeader>Patient</TableHeader>
              <TableHeader>Doctor</TableHeader>
              <TableHeader>Date & Time</TableHeader>
              <TableHeader>Type</TableHeader>
              <TableHeader>Status</TableHeader>
              <TableHeader>Actions</TableHeader>
            </tr>
          </TableHead>
          <TableBody>
            {consultations.map((consultation, index) => (
              <TableRow key={consultation.id} index={index}>
                <TableCell>
                  {(pagination.page - 1) * pagination.limit + index + 1}
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium">{consultation.user?.name}</p>
                    <p className="text-sm text-gray-500">
                      {consultation.user?.phone}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <p className="font-medium">Dr. {consultation.doctor?.name}</p>
                  <p className="text-sm text-gray-500">
                    {consultation.doctor?.specializations?.[0]}
                  </p>
                </TableCell>
                <TableCell>{formatDateTime(consultation.dateTime)}</TableCell>
                <TableCell>
                  <Badge variant={consultation.type === 'ONLINE' ? 'info' : 'success'}>
                    {consultation.type}
                  </Badge>
                </TableCell>
                <TableCell>{getStatusBadge(consultation.status)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {consultation.status === 'CONFIRMED' && (
                      <>
                        <Button
                          size="sm"
                          variant="success"
                          icon={IoCheckmarkCircle}
                          onClick={() => handleComplete(consultation.id)}
                        >
                          Complete
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={IoRefresh}
                          onClick={() => {
                            setSelectedConsultation(consultation);
                            setShowRescheduleModal(true);
                          }}
                        >
                          Reschedule
                        </Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {consultations.length === 0 && (
          <div className="text-center py-12">
            <IoCalendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No consultations found</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
        />
      )}

      {/* Reschedule Modal */}
      <Modal
        isOpen={showRescheduleModal}
        onClose={() => {
          setShowRescheduleModal(false);
          setSelectedConsultation(null);
          setNewDateTime(null);
        }}
        title="Reschedule Consultation"
      >
        <div className="space-y-6">
          {selectedConsultation && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Current Date & Time</p>
              <p className="font-medium">
                {formatDateTime(selectedConsultation.dateTime)}
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              New Date & Time
            </label>
            <DatePicker
              selected={newDateTime}
              onChange={setNewDateTime}
              showTimeSelect
              dateFormat="dd/MM/yyyy h:mm aa"
              className="input"
              placeholderText="Select new date and time"
              minDate={new Date()}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setShowRescheduleModal(false);
                setSelectedConsultation(null);
                setNewDateTime(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleReschedule}>Reschedule</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}