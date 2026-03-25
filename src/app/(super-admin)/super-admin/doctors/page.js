'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IoAdd,
  IoFilter,
  IoPrint,
  IoDownload,
  IoEye,
  IoCreate,
  IoCheckmarkCircle,
  IoCloseCircle,
  IoMedical,
} from 'react-icons/io5';
import { FaUserMd } from 'react-icons/fa';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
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
import StatsCard from '@/components/ui/StatsCard';
import { TableLoader } from '@/components/ui/Spinner';
import SearchBar from '@/components/ui/SearchBar';
import { formatDate } from '@/lib/utils';

const statusOptions = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];

const bloodGroupOptions = [
  { value: 'A+', label: 'A+' },
  { value: 'A-', label: 'A-' },
  { value: 'B+', label: 'B+' },
  { value: 'B-', label: 'B-' },
  { value: 'AB+', label: 'AB+' },
  { value: 'AB-', label: 'AB-' },
  { value: 'O+', label: 'O+' },
  { value: 'O-', label: 'O-' },
];

const emptyForm = {
  name: '',
  email: '',
  password: '',
  phone: '',
  hospitalId: '',
  specializations: '',
  qualification: '',
  experience: '',
  consultationFee: '',
  address: '',
  bloodGroup: '',
};

const sanitizeFormData = (doctor) => ({
  name: doctor.name || '',
  email: doctor.email || '',
  password: '',
  phone: doctor.phone || '',
  hospitalId: doctor.hospitalId || '',
  specializations: doctor.specializations?.join(', ') || '',
  qualification: doctor.qualification || '',
  experience: doctor.experience?.toString() || '',
  consultationFee: doctor.consultationFee?.toString() || '',
  address: doctor.address || '',
  bloodGroup: doctor.bloodGroup || '',
});

export default function DoctorsPage() {
  const [loading, setLoading] = useState(true);
  const [doctors, setDoctors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ hospitalId: '', status: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });

  useEffect(() => {
    fetchDoctors();
  }, [pagination.page, search, filters]);

  useEffect(() => {
    fetchHospitals();
  }, []);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        search,
        ...filters,
      });
      const response = await fetch(`/api/doctors?${params}`);
      const data = await response.json();
      if (response.ok) {
        setDoctors(data.doctors);
        setStats(data.stats);
        setPagination((prev) => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages,
        }));
      }
    } catch (error) {
      toast.error('Failed to fetch doctors');
    } finally {
      setLoading(false);
    }
  };

  const fetchHospitals = async () => {
    try {
      const response = await fetch('/api/hospitals?limit=100');
      const data = await response.json();
      if (response.ok) {
        setHospitals(
          data.hospitals.map((h) => ({ value: h.id, label: h.name }))
        );
      }
    } catch (error) {
      console.error('Failed to fetch hospitals');
    }
  };

  const handleSearch = useCallback((value) => {
    setSearch(value);
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, []);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleSort = (key) => {
    const direction = sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc';
    setSortConfig({ key, direction });
    const sorted = [...doctors].sort((a, b) => {
      if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
      if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    setDoctors(sorted);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name) errors.name = 'Name is required';
    if (!formData.email) errors.email = 'Email is required';
    if (!formData.password && !selectedDoctor) errors.password = 'Password is required';
    if (!formData.phone) errors.phone = 'Phone is required';
    if (!formData.hospitalId) errors.hospitalId = 'Hospital is required';
    if (!formData.qualification) errors.qualification = 'Qualification is required';
    if (!formData.experience) errors.experience = 'Experience is required';
    if (!formData.consultationFee) errors.consultationFee = 'Consultation fee is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitDoctor = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const url = selectedDoctor ? `/api/doctors/${selectedDoctor.id}` : '/api/doctors';
      const method = selectedDoctor ? 'PATCH' : 'POST';

      const payload = {
        ...formData,
        // Convert comma-separated string to array
        specializations: formData.specializations
          ? formData.specializations.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        experience: parseInt(formData.experience) || 0,
        consultationFee: parseFloat(formData.consultationFee) || 0,
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      toast.success(selectedDoctor ? 'Doctor updated successfully' : 'Doctor added successfully');
      setShowAddModal(false);
      setSelectedDoctor(null);
      setFormData(emptyForm);
      fetchDoctors();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (doctorId, newStatus) => {
    try {
      const response = await fetch(`/api/doctors/${doctorId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!response.ok) throw new Error('Failed to update status');
      toast.success('Status updated successfully');
      fetchDoctors();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleViewDoctor = async (doctorId) => {
    try {
      const response = await fetch(`/api/doctors/${doctorId}`);
      const data = await response.json();
      if (response.ok) {
        setSelectedDoctor(data.doctor);
        setShowViewModal(true);
      }
    } catch (error) {
      toast.error('Failed to fetch doctor details');
    }
  };

  const handleExport = () => {
    const exportData = doctors.map((d, index) => ({
      'S.No': index + 1,
      'Doctor ID': d.doctorId,
      'Name': d.name,
      'Email': d.email,
      'Phone': d.phone,
      'Hospital': d.hospital?.name,
      'Specializations': d.specializations?.join(', '),
      'Experience': `${d.experience} yrs`,
      'Fee': d.consultationFee,
      'Status': d.status,
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Doctors');
    XLSX.writeFile(wb, 'doctors.xlsx');
    toast.success('Exported successfully');
  };

  const statsCards = [
    { title: 'Total Doctors', value: stats.total, icon: FaUserMd, color: 'indigo' },
    { title: 'Active Doctors', value: stats.active, icon: IoCheckmarkCircle, color: 'green' },
    { title: 'Inactive Doctors', value: stats.inactive, icon: IoCloseCircle, color: 'red' },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Doctors</h1>
          <p className="text-gray-500 mt-1">Manage all registered doctors</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" icon={IoPrint} onClick={() => window.print()}>Print</Button>
          <Button variant="secondary" icon={IoDownload} onClick={handleExport}>Export</Button>
          <Button icon={IoAdd} onClick={() => { setSelectedDoctor(null); setFormData(emptyForm); setShowAddModal(true); }}>
            Add Doctor
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statsCards.map((stat, index) => (
          <StatsCard key={stat.title} {...stat} index={index} />
        ))}
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <SearchBar
              placeholder="Search by doctor name, ID or email..."
              value={search}
              onChange={handleSearch}
              onClear={() => handleSearch('')}
            />
          </div>
          <Button variant="secondary" icon={IoFilter} onClick={() => setShowFilters(!showFilters)}>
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
              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-100">
                <Select
                  placeholder="Filter by Hospital"
                  options={hospitals}
                  value={filters.hospitalId}
                  onChange={(e) => handleFilterChange('hospitalId', e.target.value)}
                />
                <Select
                  placeholder="Filter by Status"
                  options={statusOptions}
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Doctors Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <TableLoader rows={10} cols={8} />
        ) : (
          <>
            <Table>
              <TableHead>
                <tr>
                  <TableHeader>S.No</TableHeader>
                  <TableHeader sortable sortDirection={sortConfig.key === 'doctorId' ? sortConfig.direction : null} onSort={() => handleSort('doctorId')}>Doctor ID</TableHeader>
                  <TableHeader sortable sortDirection={sortConfig.key === 'name' ? sortConfig.direction : null} onSort={() => handleSort('name')}>Name</TableHeader>
                  <TableHeader>Hospital</TableHeader>
                  <TableHeader>Specializations</TableHeader>
                  <TableHeader>Experience</TableHeader>
                  <TableHeader>Fee</TableHeader>
                  <TableHeader>Consultations</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>Actions</TableHeader>
                </tr>
              </TableHead>
              <TableBody>
                {doctors.map((doctor, index) => (
                  <TableRow key={doctor.id} index={index}>
                    <TableCell>{(pagination.page - 1) * pagination.limit + index + 1}</TableCell>
                    <TableCell className="font-medium">{doctor.doctorId}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                          <span className="text-green-600 font-semibold">{doctor.name.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Dr. {doctor.name}</p>
                          <p className="text-sm text-gray-500">{doctor.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{doctor.hospital?.name}</p>
                      <p className="text-sm text-gray-500">{doctor.hospital?.city}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {doctor.specializations?.slice(0, 2).map((s) => (
                          <span key={s} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-xs">
                            {s}
                          </span>
                        ))}
                        {doctor.specializations?.length > 2 && (
                          <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                            +{doctor.specializations.length - 2}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{doctor.experience} yrs</TableCell>
                    <TableCell>₹{doctor.consultationFee}</TableCell>
                    <TableCell>{doctor._count?.consultations || 0}</TableCell>
                    <TableCell>
                      <Badge variant={doctor.status === 'ACTIVE' ? 'success' : 'danger'}>
                        {doctor.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleViewDoctor(doctor.id)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="View">
                          <IoEye className="w-5 h-5 text-gray-600" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedDoctor(doctor);
                            setFormData(sanitizeFormData(doctor));
                            setShowAddModal(true);
                          }}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <IoCreate className="w-5 h-5 text-gray-600" />
                        </button>
                        <button
                          onClick={() => handleStatusChange(doctor.id, doctor.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE')}
                          className={`p-2 rounded-lg transition-colors ${doctor.status === 'ACTIVE' ? 'hover:bg-red-50 text-red-600' : 'hover:bg-green-50 text-green-600'}`}
                          title={doctor.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        >
                          {doctor.status === 'ACTIVE' ? <IoCloseCircle className="w-5 h-5" /> : <IoCheckmarkCircle className="w-5 h-5" />}
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {doctors.length === 0 && (
              <div className="text-center py-12">
                <FaUserMd className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No doctors found</p>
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

      {/* Add/Edit Doctor Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => { setShowAddModal(false); setSelectedDoctor(null); setFormData(emptyForm); }}
        title={selectedDoctor ? 'Edit Doctor' : 'Add New Doctor'}
        size="lg"
      >
        <form onSubmit={handleSubmitDoctor} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Full Name" name="name" value={formData.name} onChange={handleFormChange} error={formErrors.name} required />
            <Input label="Email" name="email" type="email" value={formData.email} onChange={handleFormChange} error={formErrors.email} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Phone" name="phone" value={formData.phone} onChange={handleFormChange} error={formErrors.phone} required />
            <Input label="Password" name="password" type="password" value={formData.password} onChange={handleFormChange} error={formErrors.password} required={!selectedDoctor} />
          </div>
          <Select
            label="Hospital"
            name="hospitalId"
            options={hospitals}
            value={formData.hospitalId}
            onChange={handleFormChange}
            error={formErrors.hospitalId}
          />
          <Input
            label="Specializations (comma separated)"
            name="specializations"
            value={formData.specializations}
            onChange={handleFormChange}
            placeholder="e.g. Cardiology, General Medicine"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Qualification" name="qualification" value={formData.qualification} onChange={handleFormChange} error={formErrors.qualification} placeholder="e.g. MBBS, MD" required />
            <Input label="Experience (years)" name="experience" type="number" value={formData.experience} onChange={handleFormChange} error={formErrors.experience} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Consultation Fee (₹)" name="consultationFee" type="number" value={formData.consultationFee} onChange={handleFormChange} error={formErrors.consultationFee} required />
            <Select label="Blood Group" name="bloodGroup" options={bloodGroupOptions} value={formData.bloodGroup} onChange={handleFormChange} />
          </div>
          <Input label="Address" name="address" value={formData.address} onChange={handleFormChange} />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button type="submit" isLoading={isSubmitting}>
              {selectedDoctor ? 'Update Doctor' : 'Add Doctor'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Doctor Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => { setShowViewModal(false); setSelectedDoctor(null); }}
        title="Doctor Details"
        size="xl"
      >
        {selectedDoctor && (
          <div className="space-y-6">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-green-500 to-teal-600 flex items-center justify-center">
                <span className="text-3xl text-white font-bold">{selectedDoctor.name.charAt(0)}</span>
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900">Dr. {selectedDoctor.name}</h3>
                <p className="text-gray-500">{selectedDoctor.doctorId}</p>
                <p className="text-gray-500">{selectedDoctor.hospital?.name}</p>
                <Badge variant={selectedDoctor.status === 'ACTIVE' ? 'success' : 'danger'} className="mt-2">
                  {selectedDoctor.status}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{selectedDoctor.email}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium">{selectedDoctor.phone}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Qualification</p>
                <p className="font-medium">{selectedDoctor.qualification}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Experience</p>
                <p className="font-medium">{selectedDoctor.experience} years</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Consultation Fee</p>
                <p className="font-medium">₹{selectedDoctor.consultationFee}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Blood Group</p>
                <p className="font-medium">{selectedDoctor.bloodGroup || '-'}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg col-span-2">
                <p className="text-sm text-gray-500">Specializations</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedDoctor.specializations?.map((s) => (
                    <span key={s} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              {selectedDoctor.address && (
                <div className="p-4 bg-gray-50 rounded-lg col-span-2">
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="font-medium">{selectedDoctor.address}</p>
                </div>
              )}
            </div>

            {/* Consultation History */}
            {selectedDoctor.consultations && selectedDoctor.consultations.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold mb-4">
                  Recent Consultations ({selectedDoctor._count?.consultations || 0} total)
                </h4>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {selectedDoctor.consultations.map((c) => (
                    <div key={c.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{c.user?.name}</p>
                        <p className="text-sm text-gray-500">{formatDate(c.dateTime)}</p>
                        <p className="text-xs text-gray-400">{c.type}</p>
                      </div>
                      <Badge
                        variant={
                          c.status === 'COMPLETED' ? 'success' :
                          c.status === 'CANCELLED' ? 'danger' :
                          c.status === 'RESCHEDULED' ? 'warning' : 'info'
                        }
                      >
                        {c.status}
                      </Badge>
                    </div>
                  ))}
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
