// src/app/(doctor-admin)/doctor/online-consultations/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IoVideocam,
  IoCheckmarkCircle,
  IoRefresh,
  IoLink,
  IoSearch,
} from 'react-icons/io5';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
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
import Modal from '@/components/ui/Modal';
import { PageLoader } from '@/components/ui/Spinner';
import { formatDateTime } from '@/lib/utils';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

export default function DoctorOnlineConsultationsPage() {
  const [loading, setLoading] = useState(true);
  const [consultations, setConsultations] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [newDateTime, setNewDateTime] = useState(null);

  useEffect(() => {
    fetchConsultations();
  }, [pagination.page, startDate, endDate]);

  const fetchConsultations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        type: 'ONLINE',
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
        body: JSON.stringify({ status: 'COMPLETED', statusChangedBy: 'DOCTOR' }),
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
          body: JSON.stringify({
            newDateTime: newDateTime.toISOString(),
            changedBy: 'DOCTOR',
          }),
        }
      );

      if (!response.ok) throw new Error('Failed to reschedule');

      toast.success('Consultation rescheduled');
      setShowRescheduleModal(false);
      setSelectedConsultation(null);
      setNewDateTime(null);
      fetchConsultations();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const copyMeetLink = (link) => {
    navigator.clipboard.writeText(link);
    toast.success('Meet link copied');
  };

  if (loading && consultations.length === 0) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Online Consultations</h1>
        <p className="text-gray-500 mt-1">Manage your video consultations</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex items-center gap-3">
            <DatePicker
              selected={startDate}
              onChange={setStartDate}
              placeholderText="Start Date"
              className="input"
              dateFormat="dd/MM/yyyy"
            />
            <DatePicker
              selected={endDate}
              onChange={setEndDate}
              placeholderText="End Date"
              className="input"
              dateFormat="dd/MM/yyyy"
            />
            <Button
              variant="secondary"
              onClick={() => {
                setStartDate(null);
                setEndDate(null);
              }}
            >
              Clear
            </Button>
          </div>
        </div>
      </div>

      {/* Today's Consultations */}
      <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl p-6 text-white">
        <h3 className="text-lg font-semibold mb-4">Today's Online Consultations</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {consultations
            .filter(
              (c) =>
                new Date(c.dateTime).toDateString() === new Date().toDateString()
            )
            .slice(0, 3)
            .map((consultation) => (
              <div
                key={consultation.id}
                className="bg-white/20 backdrop-blur-sm rounded-lg p-4"
              >
                <p className="font-medium">{consultation.user?.name}</p>
                <p className="text-sm opacity-80">
                  {formatDateTime(consultation.dateTime)}
                </p>
                {consultation.meetLink && (
                  <a
                    href={consultation.meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-2 text-sm bg-white/20 px-3 py-1 rounded-full hover:bg-white/30"
                  >
                    <IoVideocam className="w-4 h-4" />
                    Join
                  </a>
                )}
              </div>
            ))}
          {consultations.filter(
            (c) =>
              new Date(c.dateTime).toDateString() === new Date().toDateString()
          ).length === 0 && (
            <p className="text-white/80">No consultations scheduled for today</p>
          )}
        </div>
      </div>

      {/* Consultations Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <Table>
          <TableHead>
            <tr>
              <TableHeader>S.No</TableHeader>
              <TableHeader>Patient</TableHeader>
              <TableHeader>Date & Time</TableHeader>
              <TableHeader>Description</TableHeader>
              <TableHeader>Meet Link</TableHeader>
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
                    <p className="text-sm text-gray-500">{consultation.user?.phone}</p>
                  </div>
                </TableCell>
                <TableCell>{formatDateTime(consultation.dateTime)}</TableCell>
                <TableCell>
                  <p className="max-w-xs truncate">
                    {consultation.description || '-'}
                  </p>
                </TableCell>
                <TableCell>
                  {consultation.meetLink ? (
                    <div className="flex items-center gap-2">
                      <a
                        href={consultation.meetLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Join
                      </a>
                      <button
                        onClick={() => copyMeetLink(consultation.meetLink)}
                        className="p-1 hover:bg-gray-100 rounded"
                      >
                        <IoLink className="w-4 h-4 text-gray-400" />
                      </button>
                    </div>
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell>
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
                </TableCell>
                <TableCell>
                  {consultation.status === 'CONFIRMED' && (
                    <div className="flex items-center gap-2">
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
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {consultations.length === 0 && (
          <div className="text-center py-12">
            <IoVideocam className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No online consultations found</p>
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
              <p className="text-sm text-gray-500">Patient</p>
              <p className="font-medium">{selectedConsultation.user?.name}</p>
              <p className="text-sm text-gray-500 mt-2">Current Date & Time</p>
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