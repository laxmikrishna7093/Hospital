// src/app/(hospital-admin)/hospital/doctors/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IoAdd,
  IoSearch,
  IoEye,
  IoCreate,
  IoCheckmarkCircle,
  IoCloseCircle,
} from 'react-icons/io5';
import { FaUserMd } from 'react-icons/fa';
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

const specializations = [
  { value: 'Cardiology', label: 'Cardiology' },
  { value: 'Dermatology', label: 'Dermatology' },
  { value: 'Orthopedics', label: 'Orthopedics' },
  { value: 'Pediatrics', label: 'Pediatrics' },
  { value: 'Neurology', label: 'Neurology' },
  { value: 'Gynecology', label: 'Gynecology' },
  { value: 'General Medicine', label: 'General Medicine' },
  { value: 'ENT', label: 'ENT' },
  { value: 'Ophthalmology', label: 'Ophthalmology' },
];

const dutyTimingOptions = [
  { value: 'FULL_DAY', label: 'Full Day (9 AM - 9 PM)' },
  { value: 'MORNING', label: 'Morning (9 AM - 2 PM)' },
  { value: 'EVENING', label: 'Evening (2 PM - 9 PM)' },
  { value: 'CUSTOM', label: 'Custom' },
];

const bloodGroups = [
  { value: 'A+', label: 'A+' },
  { value: 'A-', label: 'A-' },
  { value: 'B+', label: 'B+' },
  { value: 'B-', label: 'B-' },
  { value: 'O+', label: 'O+' },
  { value: 'O-', label: 'O-' },
  { value: 'AB+', label: 'AB+' },
  { value: 'AB-', label: 'AB-' },
];

export default function HospitalDoctorsPage() {
  const [loading, setLoading] = useState(true);
  const [doctors, setDoctors] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [search, setSearch] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    specializations: [],
    qualification: '',
    experience: '',
    consultationFee: '',
    bloodGroup: '',
    dutyTiming: 'FULL_DAY',
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    fetchDoctors();
  }, [pagination.page, search, specializationFilter]);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        search,
        specialization: specializationFilter,
      });

      const response = await fetch(`/api/doctors?${params}`);
      const data = await response.json();

      if (response.ok) {
        setDoctors(data.doctors);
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

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSpecializationChange = (e) => {
    const value = e.target.value;
    setFormData((prev) => {
      const specs = prev.specializations.includes(value)
        ? prev.specializations.filter((s) => s !== value)
        : [...prev.specializations, value];
      return { ...prev, specializations: specs };
    });
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name) errors.name = 'Name is required';
    if (!formData.email) errors.email = 'Email is required';
    if (!selectedDoctor && !formData.password) errors.password = 'Password is required';
    if (!selectedDoctor && formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    if (!formData.phone) errors.phone = 'Phone is required';
    if (formData.specializations.length === 0) {
      errors.specializations = 'Select at least one specialization';
    }
    if (!formData.qualification) errors.qualification = 'Qualification is required';
    if (!formData.experience) errors.experience = 'Experience is required';
    if (!formData.consultationFee) errors.consultationFee = 'Consultation fee is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const url = selectedDoctor
        ? `/api/doctors/${selectedDoctor.id}`
        : '/api/doctors';
      const method = selectedDoctor ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message);
      }

      toast.success(
        selectedDoctor ? 'Doctor updated successfully' : 'Doctor added successfully'
      );
      setShowAddModal(false);
      resetForm();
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

  const handleViewDoctor = (doctor) => {
    setSelectedDoctor(doctor);
    setShowViewModal(true);
  };

  const handleEditDoctor = (doctor) => {
    setSelectedDoctor(doctor);
    setFormData({
      name: doctor.name,
      email: doctor.email,
      password: '',
      confirmPassword: '',
      phone: doctor.phone,
      address: doctor.address || '',
      specializations: doctor.specializations,
      qualification: doctor.qualification,
      experience: doctor.experience.toString(),
      consultationFee: doctor.consultationFee.toString(),
      bloodGroup: doctor.bloodGroup || '',
      dutyTiming: doctor.dutyTiming?.type || 'FULL_DAY',
    });
    setShowAddModal(true);
  };

  const resetForm = () => {
    setSelectedDoctor(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      address: '',
      specializations: [],
      qualification: '',
      experience: '',
      consultationFee: '',
      bloodGroup: '',
      dutyTiming: 'FULL_DAY',
    });
    setFormErrors({});
  };

  if (loading && doctors.length === 0) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Doctors</h1>
          <p className="text-gray-500 mt-1">Manage hospital doctors</p>
        </div>
        <Button
          icon={IoAdd}
          onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}
        >
          Add Doctor
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <SearchBar
              placeholder="Search by doctor name..."
              value={search}
              onChange={setSearch}
              onClear={() => setSearch('')}
            />
          </div>
          <Select
            placeholder="All Specializations"
            options={[{ value: '', label: 'All Specializations' }, ...specializations]}
            value={specializationFilter}
            onChange={(e) => setSpecializationFilter(e.target.value)}
            className="w-full md:w-48"
          />
        </div>
      </div>

      {/* Doctors Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <Table>
          <TableHead>
            <tr>
              <TableHeader>S.No</TableHeader>
              <TableHeader>Doctor ID</TableHeader>
              <TableHeader>Name</TableHeader>
              <TableHeader>Specialization</TableHeader>
              <TableHeader>Experience</TableHeader>
              <TableHeader>Phone</TableHeader>
              <TableHeader>Status</TableHeader>
              <TableHeader>Actions</TableHeader>
            </tr>
          </TableHead>
          <TableBody>
            {doctors.map((doctor, index) => (
              <TableRow key={doctor.id} index={index}>
                <TableCell>
                  {(pagination.page - 1) * pagination.limit + index + 1}
                </TableCell>
                <TableCell className="font-medium">{doctor.doctorId}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                      <FaUserMd className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">Dr. {doctor.name}</p>
                      <p className="text-sm text-gray-500">{doctor.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {doctor.specializations.slice(0, 2).map((spec) => (
                      <Badge key={spec} variant="info">
                        {spec}
                      </Badge>
                    ))}
                    {doctor.specializations.length > 2 && (
                      <Badge variant="default">
                        +{doctor.specializations.length - 2}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>{doctor.experience} years</TableCell>
                <TableCell>{doctor.phone}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      doctor.status === 'ACTIVE'
                        ? 'success'
                        : doctor.status === 'INACTIVE'
                        ? 'danger'
                        : 'warning'
                    }
                  >
                    {doctor.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleViewDoctor(doctor)}
                      className="p-2 hover:bg-gray-100 rounded-lg"
                      title="View"
                    >
                      <IoEye className="w-5 h-5 text-gray-600" />
                    </button>
                    <button
                      onClick={() => handleEditDoctor(doctor)}
                      className="p-2 hover:bg-gray-100 rounded-lg"
                      title="Edit"
                    >
                      <IoCreate className="w-5 h-5 text-gray-600" />
                    </button>
                    <button
                      onClick={() =>
                        handleStatusChange(
                          doctor.id,
                          doctor.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
                        )
                      }
                      className={`p-2 rounded-lg ${
                        doctor.status === 'ACTIVE'
                          ? 'hover:bg-red-50 text-red-600'
                          : 'hover:bg-green-50 text-green-600'
                      }`}
                      title={doctor.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                    >
                      {doctor.status === 'ACTIVE' ? (
                        <IoCloseCircle className="w-5 h-5" />
                      ) : (
                        <IoCheckmarkCircle className="w-5 h-5" />
                      )}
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
        onClose={() => {
          setShowAddModal(false);
          resetForm();
        }}
        title={selectedDoctor ? 'Edit Doctor' : 'Add New Doctor'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Doctor Name"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              error={formErrors.name}
              disabled={selectedDoctor}
            />
            <Input
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleFormChange}
              error={formErrors.email}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Phone Number"
              name="phone"
              value={formData.phone}
              onChange={handleFormChange}
              error={formErrors.phone}
            />
            <Select
              label="Blood Group"
              name="bloodGroup"
              options={bloodGroups}
              value={formData.bloodGroup}
              onChange={handleFormChange}
            />
          </div>

          {!selectedDoctor && (
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleFormChange}
                error={formErrors.password}
              />
              <Input
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleFormChange}
                error={formErrors.confirmPassword}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Specializations
            </label>
            <div className="flex flex-wrap gap-2">
              {specializations.map((spec) => (
                <label
                  key={spec.value}
                  className={`px-3 py-2 rounded-lg border cursor-pointer transition-colors ${
                    formData.specializations.includes(spec.value)
                      ? 'bg-indigo-500 text-white border-indigo-500'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    value={spec.value}
                    checked={formData.specializations.includes(spec.value)}
                    onChange={handleSpecializationChange}
                    className="hidden"
                  />
                  {spec.label}
                </label>
              ))}
            </div>
            {formErrors.specializations && (
              <p className="text-sm text-red-500 mt-1">{formErrors.specializations}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Qualification"
              name="qualification"
              placeholder="e.g., MBBS, MD"
              value={formData.qualification}
              onChange={handleFormChange}
              error={formErrors.qualification}
            />
            <Input
              label="Experience (years)"
              name="experience"
              type="number"
              value={formData.experience}
              onChange={handleFormChange}
              error={formErrors.experience}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Consultation Fee (₹)"
              name="consultationFee"
              type="number"
              value={formData.consultationFee}
              onChange={handleFormChange}
              error={formErrors.consultationFee}
            />
            <Select
              label="Duty Timing"
              name="dutyTiming"
              options={dutyTimingOptions}
              value={formData.dutyTiming}
              onChange={handleFormChange}
            />
          </div>

          <Input
            label="Address"
            name="address"
            value={formData.address}
            onChange={handleFormChange}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowAddModal(false);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {selectedDoctor ? 'Update Doctor' : 'Add Doctor'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Doctor Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setSelectedDoctor(null);
        }}
        title="Doctor Details"
        size="lg"
      >
        {selectedDoctor && (
          <div className="space-y-6">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-green-500 to-teal-600 flex items-center justify-center">
                <FaUserMd className="w-10 h-10 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900">
                  Dr. {selectedDoctor.name}
                </h3>
                <p className="text-gray-500">{selectedDoctor.doctorId}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedDoctor.specializations.map((spec) => (
                    <Badge key={spec} variant="info">
                      {spec}
                    </Badge>
                  ))}
                </div>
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
                <p className="text-sm text-gray-500">Experience</p>
                <p className="font-medium">{selectedDoctor.experience} years</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Consultation Fee</p>
                <p className="font-medium">₹{selectedDoctor.consultationFee}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Qualification</p>
                <p className="font-medium">{selectedDoctor.qualification}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Blood Group</p>
                <p className="font-medium">{selectedDoctor.bloodGroup || '-'}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Total Consultations</p>
                <p className="font-medium">{selectedDoctor._count?.consultations || 0}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Status</p>
                <Badge
                  variant={selectedDoctor.status === 'ACTIVE' ? 'success' : 'danger'}
                >
                  {selectedDoctor.status}
                </Badge>
              </div>
            </div>

            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setShowViewModal(false)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}