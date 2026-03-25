'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IoCalendar,
  IoFilter,
  IoDownload,
  IoPrint,
  IoEye,
} from 'react-icons/io5';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import Button from '@/components/ui/Button';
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
import { TableLoader } from '@/components/ui/Spinner';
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

const typeOptions = [
  { value: '', label: 'All Types' },
  { value: 'ONLINE', label: 'Online' },
  { value: 'OFFLINE', label: 'In-Person' },
];

const getStatusBadge = (status) => {
  const variants = {
    PENDING: 'warning',
    CONFIRMED: 'info',
    COMPLETED: 'success',
    CANCELLED: 'danger',
    RESCHEDULED: 'warning',
  };
  return <Badge variant={variants[status] || 'info'}>{status}</Badge>;
};

export default function HospitalHistoryPage() {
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
  const [typeFilter, setTypeFilter] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, [pagination.page, search, statusFilter, typeFilter, startDate, endDate]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        search,
        status: statusFilter,
        type: typeFilter,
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
      toast.error('Failed to fetch history');
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setStatusFilter('');
    setTypeFilter('');
    setStartDate(null);
    setEndDate(null);
    setSearch('');
  };

  const handleExport = () => {
    const exportData = consultations.map((c, index) => ({
      'S.No': index + 1,
      'Consultation ID': c.consultationId,
      'Patient': c.user?.name,
      'Phone': c.user?.phone,
      'Doctor': `Dr. ${c.doctor?.name}`,
      'Specialization': c.doctor?.specializations?.[0] || '-',
      'Type': c.type,
      'Date & Time': formatDateTime(c.dateTime),
      'Status': c.status,
      'Payment': c.payment?.status || '-',
      'Amount': c.payment?.amount ? `₹${c.payment.amount}` : '-',
      'Changed By': c.statusChangedBy || '-',
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Consultation History');
    XLSX.writeFile(wb, 'consultation_history.xlsx');
    toast.success('Exported successfully');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Consultation History</h1>
          <p className="text-gray-500 mt-1">View all past and present consultations</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" icon={IoPrint} onClick={() => window.print()}>Print</Button>
          <Button variant="secondary" icon={IoDownload} onClick={handleExport}>Export</Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <SearchBar
              placeholder="Search by patient name or consultation ID..."
              value={search}
              onChange={setSearch}
              onClear={() => setSearch('')}
            />
          </div>
          <Button
            variant="secondary"
            icon={IoFilter}
            onClick={() => setShowFilters(!showFilters)}
          >
            Filters
          </Button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-4 pt-4 border-t border-gray-100">
                <Select
                  placeholder="Status"
                  options={statusOptions}
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setPagination((p) => ({ ...p, page: 1 })); }}
                />
                <Select
                  placeholder="Type"
                  options={typeOptions}
                  value={typeFilter}
                  onChange={(e) => { setTypeFilter(e.target.value); setPagination((p) => ({ ...p, page: 1 })); }}
                />
                <div>
                  <DatePicker
                    selected={startDate}
                    onChange={setStartDate}
                    placeholderText="Start Date"
                    className="input w-full"
                    dateFormat="dd/MM/yyyy"
                  />
                </div>
                <div>
                  <DatePicker
                    selected={endDate}
                    onChange={setEndDate}
                    placeholderText="End Date"
                    className="input w-full"
                    dateFormat="dd/MM/yyyy"
                    minDate={startDate}
                  />
                </div>
                <Button variant="secondary" onClick={handleClearFilters}>
                  Clear Filters
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'RESCHEDULED'].map((s) => {
          const count = consultations.filter((c) => c.status === s).length;
          const colors = {
            PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-200',
            CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200',
            COMPLETED: 'bg-green-50 text-green-700 border-green-200',
            CANCELLED: 'bg-red-50 text-red-700 border-red-200',
            RESCHEDULED: 'bg-orange-50 text-orange-700 border-orange-200',
          };
          return (
            <div
              key={s}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${colors[s]} ${statusFilter === s ? 'ring-2 ring-offset-1 ring-gray-400' : ''}`}
              onClick={() => { setStatusFilter(statusFilter === s ? '' : s); setPagination((p) => ({ ...p, page: 1 })); }}
            >
              <p className="text-2xl font-bold">{count}</p>
              <p className="text-sm capitalize">{s.toLowerCase()}</p>
            </div>
          );
        })}
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <TableLoader rows={10} cols={8} />
        ) : (
          <>
            <Table>
              <TableHead>
                <tr>
                  <TableHeader>S.No</TableHeader>
                  <TableHeader>Consultation ID</TableHeader>
                  <TableHeader>Patient</TableHeader>
                  <TableHeader>Doctor</TableHeader>
                  <TableHeader>Date & Time</TableHeader>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Payment</TableHeader>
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
                    <TableCell className="font-medium text-indigo-600">
                      {consultation.consultationId}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{consultation.user?.name}</p>
                        <p className="text-sm text-gray-500">{consultation.user?.phone}</p>
                        {consultation.familyMember && (
                          <p className="text-xs text-indigo-500">
                            For: {consultation.familyMember.name} ({consultation.familyMember.relation})
                          </p>
                        )}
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
                    <TableCell>
                      {consultation.payment ? (
                        <div>
                          <Badge variant={consultation.payment.status === 'PAID' ? 'success' : 'warning'}>
                            {consultation.payment.status}
                          </Badge>
                          <p className="text-xs text-gray-500 mt-1">₹{consultation.payment.amount}</p>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </TableCell>
                    <TableCell>{getStatusBadge(consultation.status)}</TableCell>
                    <TableCell>
                      <button
                        onClick={() => { setSelectedConsultation(consultation); setShowViewModal(true); }}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <IoEye className="w-5 h-5 text-gray-600" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {consultations.length === 0 && (
              <div className="text-center py-12">
                <IoCalendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No consultation history found</p>
                {(statusFilter || typeFilter || startDate || endDate) && (
                  <button onClick={handleClearFilters} className="mt-2 text-indigo-600 text-sm hover:underline">
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </>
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

      {/* View Details Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => { setShowViewModal(false); setSelectedConsultation(null); }}
        title="Consultation Details"
        size="lg"
      >
        {selectedConsultation && (
          <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div>
                <p className="text-sm text-gray-500">Consultation ID</p>
                <p className="font-bold text-indigo-600">{selectedConsultation.consultationId}</p>
              </div>
              <div className="text-right">
                {getStatusBadge(selectedConsultation.status)}
                {selectedConsultation.statusChangedBy && (
                  <p className="text-xs text-gray-400 mt-1">by {selectedConsultation.statusChangedBy}</p>
                )}
              </div>
            </div>

            {/* Patient & Doctor */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-indigo-50 rounded-lg">
                <p className="text-sm text-indigo-500 font-medium mb-2">Patient</p>
                <p className="font-semibold">{selectedConsultation.user?.name}</p>
                <p className="text-sm text-gray-600">{selectedConsultation.user?.phone}</p>
                <p className="text-sm text-gray-600">{selectedConsultation.user?.email}</p>
                {selectedConsultation.familyMember && (
                  <div className="mt-2 pt-2 border-t border-indigo-100">
                    <p className="text-xs text-indigo-500">Consulting for</p>
                    <p className="text-sm font-medium">{selectedConsultation.familyMember.name}</p>
                    <p className="text-xs text-gray-500">{selectedConsultation.familyMember.relation}</p>
                  </div>
                )}
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-green-500 font-medium mb-2">Doctor</p>
                <p className="font-semibold">Dr. {selectedConsultation.doctor?.name}</p>
                <p className="text-sm text-gray-600">
                  {selectedConsultation.doctor?.specializations?.join(', ')}
                </p>
              </div>
            </div>

            {/* Consultation Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Date & Time</p>
                <p className="font-medium">{formatDateTime(selectedConsultation.dateTime)}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Type</p>
                <Badge variant={selectedConsultation.type === 'ONLINE' ? 'info' : 'success'}>
                  {selectedConsultation.type}
                </Badge>
              </div>
              {selectedConsultation.rescheduledFrom && (
                <div className="p-4 bg-orange-50 rounded-lg col-span-2">
                  <p className="text-sm text-orange-500">Rescheduled From</p>
                  <p className="font-medium">{formatDateTime(selectedConsultation.rescheduledFrom)}</p>
                </div>
              )}
              {selectedConsultation.description && (
                <div className="p-4 bg-gray-50 rounded-lg col-span-2">
                  <p className="text-sm text-gray-500">Description</p>
                  <p className="font-medium">{selectedConsultation.description}</p>
                </div>
              )}
              {selectedConsultation.meetLink && (
                <div className="p-4 bg-blue-50 rounded-lg col-span-2">
                  <p className="text-sm text-blue-500">Meet Link</p>
                  <a href={selectedConsultation.meetLink} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline break-all">
                    {selectedConsultation.meetLink}
                  </a>
                </div>
              )}
            </div>

            {/* Payment */}
            {selectedConsultation.payment && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 font-medium mb-3">Payment Details</p>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Amount</p>
                    <p className="font-semibold">₹{selectedConsultation.payment.amount}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Status</p>
                    <Badge variant={selectedConsultation.payment.status === 'PAID' ? 'success' : 'warning'}>
                      {selectedConsultation.payment.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Payment ID</p>
                    <p className="text-sm font-medium">{selectedConsultation.payment.paymentId}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setShowViewModal(false)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
