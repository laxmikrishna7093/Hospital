// src/app/(hospital-admin)/hospital/online-consultations/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IoVideocam,
  IoCheckmarkCircle,
  IoLink,
  IoSearch,
  IoFilter,
} from 'react-icons/io5';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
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

export default function OnlineConsultationsPage() {
  const [loading, setLoading] = useState(true);
  const [consultations, setConsultations] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  useEffect(() => {
    fetchConsultations();
  }, [pagination.page, search, startDate, endDate]);

  const fetchConsultations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        search,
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
        body: JSON.stringify({ status: 'COMPLETED' }),
      });

      if (!response.ok) throw new Error('Failed to update');

      toast.success('Consultation marked as completed');
      fetchConsultations();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const copyMeetLink = (link) => {
    navigator.clipboard.writeText(link);
    toast.success('Meet link copied to clipboard');
  };

  if (loading && consultations.length === 0) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Online Consultations</h1>
        <p className="text-gray-500 mt-1">Manage video consultations</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <SearchBar
              placeholder="Search by patient name..."
              value={search}
              onChange={setSearch}
              onClear={() => setSearch('')}
            />
          </div>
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
          </div>
        </div>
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
                <TableCell>
                  <p className="font-medium">Dr. {consultation.doctor?.name}</p>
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
                        className="text-indigo-600 hover:text-indigo-700 font-medium"
                      >
                        Join Meet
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
                    <Button
                      size="sm"
                      variant="success"
                      icon={IoCheckmarkCircle}
                      onClick={() => handleComplete(consultation.id)}
                    >
                      Complete
                    </Button>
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
    </div>
  );
}