'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IoAdd,
  IoCloudUpload,
  IoFilter,
  IoPrint,
  IoDownload,
  IoEye,
  IoCreate,
  IoCheckmarkCircle,
  IoCloseCircle,
  IoDocumentText,
} from 'react-icons/io5';
import { FaHospital } from 'react-icons/fa';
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
import { TableLoader } from '@/components/ui/Spinner';
import SearchBar from '@/components/ui/SearchBar';

const hospitalTypes = [
  { value: 'MULTI_SPECIALITY', label: 'Multi Speciality' },
  { value: 'NORMAL', label: 'Normal' },
  { value: 'CLINIC', label: 'Clinic' },
];

const statusOptions = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];

const timingOptions = [
  { value: '24x7', label: '24x7' },
  { value: '9am-9pm', label: '9 AM - 9 PM' },
  { value: '9am-6pm', label: '9 AM - 6 PM' },
  { value: 'custom', label: 'Custom' },
];

const emptyForm = {
  name: '',
  email: '',
  password: '',
  phone: '',
  address: '',
  locationLink: '',
  state: '',
  district: '',
  city: '',
  pincode: '',
  type: '',
  website: '',
  timings: '24x7',
};

// ✅ Normalize timings object or string to display string
const normalizeTimings = (timings) => {
  if (!timings) return '24x7';
  if (typeof timings === 'string') return timings;
  if (timings.is24x7) return '24x7';
  if (timings.open && timings.close) return `${timings.open} - ${timings.close}`;
  return '24x7';
};

// ✅ Sanitize hospital data for form — replace nulls with empty strings
const sanitizeFormData = (hospital) => ({
  name: hospital.name || '',
  email: hospital.email || '',
  password: '',
  phone: hospital.phone || '',
  address: hospital.address || '',
  locationLink: hospital.locationLink || '',
  state: hospital.state || '',
  district: hospital.district || '',
  city: hospital.city || '',
  pincode: hospital.pincode || '',
  type: hospital.type || '',
  website: hospital.website || '',
  timings: normalizeTimings(hospital.timings),
});

export default function HospitalsPage() {
  const [loading, setLoading] = useState(true);
  const [hospitals, setHospitals] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ state: '', district: '', city: '', type: '', status: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });

  useEffect(() => {
    fetchHospitals();
  }, [pagination.page, search, filters]);

  const fetchHospitals = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        search,
        ...filters,
      });
      const response = await fetch(`/api/hospitals?${params}`);
      const data = await response.json();
      if (response.ok) {
        setHospitals(data.hospitals);
        setPagination((prev) => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages,
        }));
      }
    } catch (error) {
      toast.error('Failed to fetch hospitals');
    } finally {
      setLoading(false);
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
    const sorted = [...hospitals].sort((a, b) => {
      if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
      if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    setHospitals(sorted);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name) errors.name = 'Hospital name is required';
    if (!formData.email) errors.email = 'Email is required';
    if (!formData.password && !selectedHospital) errors.password = 'Password is required';
    if (!formData.phone) errors.phone = 'Phone is required';
    if (!formData.address) errors.address = 'Address is required';
    if (!formData.state) errors.state = 'State is required';
    if (!formData.city) errors.city = 'City is required';
    if (!formData.type) errors.type = 'Type is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitHospital = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const url = selectedHospital ? `/api/hospitals/${selectedHospital.id}` : '/api/hospitals';
      const method = selectedHospital ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      toast.success(selectedHospital ? 'Hospital updated successfully' : 'Hospital added successfully');
      setShowAddModal(false);
      setSelectedHospital(null);
      setFormData(emptyForm);
      fetchHospitals();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (hospitalId, newStatus) => {
    try {
      const response = await fetch(`/api/hospitals/${hospitalId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!response.ok) throw new Error('Failed to update status');
      toast.success('Status updated successfully');
      fetchHospitals();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleViewHospital = async (hospitalId) => {
    try {
      const response = await fetch(`/api/hospitals/${hospitalId}`);
      const data = await response.json();
      if (response.ok) {
        setSelectedHospital(data.hospital);
        setShowViewModal(true);
      }
    } catch (error) {
      toast.error('Failed to fetch hospital details');
    }
  };

  const handleExport = () => {
    const exportData = hospitals.map((h, index) => ({
      'S.No': index + 1,
      'Hospital ID': h.hospitalId,
      'Hospital Name': h.name,
      'Email': h.email,
      'Phone': h.phone,
      'Type': h.type,
      'Status': h.status,
      'Total Consultations': h._count?.consultations || 0,
      'Today Consultations': h.todayConsultations || 0,
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Hospitals');
    XLSX.writeFile(wb, 'hospitals.xlsx');
    toast.success('Exported successfully');
  };

  // ✅ Download Sample Template
  const handleDownloadSample = () => {
    const sampleData = [
      {
        name: 'Apollo Hospital',
        email: 'apollo@hospital.com',
        phone: '9876543210',
        password: 'Apollo@123',
        address: '42 Jubilee Hills, Road No. 36',
        state: 'Telangana',
        district: 'Hyderabad',
        city: 'Hyderabad',
        pincode: '500033',
        type: 'MULTI_SPECIALITY',
        timings: '24x7',
        website: 'www.apollohospitals.com',
      },
      {
        name: 'City Care Clinic',
        email: 'citycare@clinic.com',
        phone: '9876543211',
        password: 'CityC@123',
        address: '12 MG Road, Opposite Bus Stand',
        state: 'Karnataka',
        district: 'Bangalore Urban',
        city: 'Bangalore',
        pincode: '560001',
        type: 'CLINIC',
        timings: '9am-9pm',
        website: 'www.citycare.com',
      },
      {
        name: 'Sunrise General Hospital',
        email: 'sunrise@hospital.com',
        phone: '9876543212',
        password: 'Sunrise@123',
        address: '88 Anna Salai, Near Central Station',
        state: 'Tamil Nadu',
        district: 'Chennai',
        city: 'Chennai',
        pincode: '600002',
        type: 'NORMAL',
        timings: '9am-6pm',
        website: '',
      },
      {
        name: 'Lifeline Multi Speciality',
        email: 'lifeline@hospital.com',
        phone: '9876543213',
        password: 'Lifeline@123',
        address: '5 Park Street, 3rd Floor',
        state: 'West Bengal',
        district: 'Kolkata',
        city: 'Kolkata',
        pincode: '700016',
        type: 'MULTI_SPECIALITY',
        timings: '24x7',
        website: 'www.lifelinehospital.com',
      },
      {
        name: 'Green Valley Clinic',
        email: 'greenvalley@clinic.com',
        phone: '9876543214',
        password: 'Green@123',
        address: '101 Linking Road, Bandra West',
        state: 'Maharashtra',
        district: 'Mumbai',
        city: 'Mumbai',
        pincode: '400050',
        type: 'CLINIC',
        timings: '9am-9pm',
        website: '',
      },
    ];

    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Hospitals');
    XLSX.writeFile(wb, 'hospitals_bulk_upload_sample.xlsx');
    toast.success('Sample template downloaded successfully');
  };

  const handleBulkUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const workbook = XLSX.read(event.target.result, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(worksheet);
        const response = await fetch('/api/hospitals/bulk-upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ hospitals: data }),
        });
        if (!response.ok) throw new Error('Bulk upload failed');
        toast.success('Hospitals uploaded successfully');
        setShowBulkUploadModal(false);
        fetchHospitals();
      } catch (error) {
        toast.error(error.message);
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hospitals</h1>
          <p className="text-gray-500 mt-1">Manage all registered hospitals</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" icon={IoCloudUpload} onClick={() => setShowBulkUploadModal(true)}>
            Bulk Upload
          </Button>
          <Button icon={IoAdd} onClick={() => { setSelectedHospital(null); setFormData(emptyForm); setShowAddModal(true); }}>
            Add Hospital
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <SearchBar
              placeholder="Search by hospital name or ID..."
              value={search}
              onChange={handleSearch}
              onClear={() => handleSearch('')}
            />
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" icon={IoFilter} onClick={() => setShowFilters(!showFilters)}>Filters</Button>
            <Button variant="secondary" icon={IoPrint} onClick={() => window.print()}>Print</Button>
            <Button variant="secondary" icon={IoDownload} onClick={handleExport}>Export</Button>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-4 pt-4 border-t border-gray-100">
                <Input placeholder="State" value={filters.state} onChange={(e) => handleFilterChange('state', e.target.value)} />
                <Input placeholder="District" value={filters.district} onChange={(e) => handleFilterChange('district', e.target.value)} />
                <Input placeholder="City" value={filters.city} onChange={(e) => handleFilterChange('city', e.target.value)} />
                <Select placeholder="Type" options={hospitalTypes} value={filters.type} onChange={(e) => handleFilterChange('type', e.target.value)} />
                <Select placeholder="Status" options={statusOptions} value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Hospitals Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <TableLoader rows={10} cols={10} />
        ) : (
          <>
            <Table>
              <TableHead>
                <tr>
                  <TableHeader>S.No</TableHeader>
                  <TableHeader sortable sortDirection={sortConfig.key === 'hospitalId' ? sortConfig.direction : null} onSort={() => handleSort('hospitalId')}>Hospital ID</TableHeader>
                  <TableHeader sortable sortDirection={sortConfig.key === 'name' ? sortConfig.direction : null} onSort={() => handleSort('name')}>Hospital Name</TableHeader>
                  <TableHeader>Total Consultations</TableHeader>
                  <TableHeader>Today</TableHeader>
                  <TableHeader>Accepted</TableHeader>
                  <TableHeader>Declined</TableHeader>
                  <TableHeader>Rescheduled</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>Actions</TableHeader>
                </tr>
              </TableHead>
              <TableBody>
                {hospitals.map((hospital, index) => (
                  <TableRow key={hospital.id} index={index}>
                    <TableCell>{(pagination.page - 1) * pagination.limit + index + 1}</TableCell>
                    <TableCell className="font-medium">{hospital.hospitalId}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
                          <FaHospital className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{hospital.name}</p>
                          <p className="text-sm text-gray-500">{hospital.city}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{hospital._count?.consultations || 0}</TableCell>
                    <TableCell>{hospital.todayConsultations || 0}</TableCell>
                    <TableCell className="text-green-600">{hospital.accepted || 0}</TableCell>
                    <TableCell className="text-red-600">{hospital.declined || 0}</TableCell>
                    <TableCell className="text-yellow-600">{hospital.rescheduled || 0}</TableCell>
                    <TableCell>
                      <Badge variant={hospital.status === 'ACTIVE' ? 'success' : 'danger'}>
                        {hospital.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleViewHospital(hospital.id)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="View">
                          <IoEye className="w-5 h-5 text-gray-600" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedHospital(hospital);
                            setFormData(sanitizeFormData(hospital));
                            setShowAddModal(true);
                          }}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <IoCreate className="w-5 h-5 text-gray-600" />
                        </button>
                        <button
                          onClick={() => handleStatusChange(hospital.id, hospital.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE')}
                          className={`p-2 rounded-lg transition-colors ${hospital.status === 'ACTIVE' ? 'hover:bg-red-50 text-red-600' : 'hover:bg-green-50 text-green-600'}`}
                          title={hospital.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        >
                          {hospital.status === 'ACTIVE' ? <IoCloseCircle className="w-5 h-5" /> : <IoCheckmarkCircle className="w-5 h-5" />}
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {hospitals.length === 0 && (
              <div className="text-center py-12">
                <FaHospital className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No hospitals found</p>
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

      {/* Add/Edit Hospital Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => { setShowAddModal(false); setSelectedHospital(null); setFormData(emptyForm); }}
        title={selectedHospital ? 'Edit Hospital' : 'Add New Hospital'}
        size="lg"
      >
        <form onSubmit={handleSubmitHospital} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Hospital Name" name="name" value={formData.name} onChange={handleFormChange} error={formErrors.name} required />
            <Input label="Email" name="email" type="email" value={formData.email} onChange={handleFormChange} error={formErrors.email} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Phone Number" name="phone" value={formData.phone} onChange={handleFormChange} error={formErrors.phone} required />
            <Input label="Password" name="password" type="password" value={formData.password} onChange={handleFormChange} error={formErrors.password} required={!selectedHospital} />
          </div>
          <Input label="Address" name="address" value={formData.address} onChange={handleFormChange} error={formErrors.address} required />
          <Input label="Location Link (Google Maps)" name="locationLink" value={formData.locationLink} onChange={handleFormChange} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="State" name="state" value={formData.state} onChange={handleFormChange} error={formErrors.state} required />
            <Input label="District" name="district" value={formData.district} onChange={handleFormChange} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="City" name="city" value={formData.city} onChange={handleFormChange} error={formErrors.city} required />
            <Input label="Pincode" name="pincode" value={formData.pincode} onChange={handleFormChange} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Hospital Type" name="type" options={hospitalTypes} value={formData.type} onChange={handleFormChange} error={formErrors.type} />
            <Select label="Timings" name="timings" options={timingOptions} value={formData.timings} onChange={handleFormChange} />
          </div>
          <Input label="Website" name="website" value={formData.website} onChange={handleFormChange} />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button type="submit" isLoading={isSubmitting}>
              {selectedHospital ? 'Update Hospital' : 'Add Hospital'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Hospital Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => { setShowViewModal(false); setSelectedHospital(null); }}
        title="Hospital Details"
        size="xl"
      >
        {selectedHospital && (
          <div className="space-y-6">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center">
                <FaHospital className="w-10 h-10 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900">{selectedHospital.name}</h3>
                <p className="text-gray-500">{selectedHospital.hospitalId}</p>
                <Badge variant={selectedHospital.status === 'ACTIVE' ? 'success' : 'danger'} className="mt-2">
                  {selectedHospital.status}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{selectedHospital.email}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium">{selectedHospital.phone}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Type</p>
                <p className="font-medium">{selectedHospital.type}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Timings</p>
                <p className="font-medium">{normalizeTimings(selectedHospital.timings)}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg col-span-2">
                <p className="text-sm text-gray-500">Address</p>
                <p className="font-medium">{selectedHospital.address}</p>
                <p className="text-sm text-gray-500">
                  {selectedHospital.city}, {selectedHospital.district}, {selectedHospital.state} - {selectedHospital.pincode}
                </p>
              </div>
            </div>

            {selectedHospital.doctors && selectedHospital.doctors.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold mb-4">Doctors ({selectedHospital.doctors.length})</h4>
                <div className="space-y-3">
                  {selectedHospital.doctors.map((doctor) => (
                    <div key={doctor.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                          <span className="text-green-600 font-semibold">{doctor.name.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="font-medium">Dr. {doctor.name}</p>
                          <p className="text-sm text-gray-500">{doctor.specializations?.join(', ')}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">{doctor.experience} years exp.</p>
                        <p className="font-medium">₹{doctor.consultationFee}</p>
                      </div>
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

      {/* Bulk Upload Modal */}
      <Modal
        isOpen={showBulkUploadModal}
        onClose={() => setShowBulkUploadModal(false)}
        title="Bulk Upload Hospitals"
      >
        <div className="space-y-6">
          {/* ✅ Download Sample Template Button */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <IoDocumentText className="w-6 h-6 text-indigo-600" />
                <div>
                  <p className="font-medium text-indigo-900">Need a template?</p>
                  <p className="text-sm text-indigo-700">Download our sample Excel file with example data</p>
                </div>
              </div>
              <Button variant="secondary" icon={IoDownload} onClick={handleDownloadSample}>
                Download Sample
              </Button>
            </div>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
            <IoCloudUpload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">Upload Excel file with hospital data</p>
            <p className="text-sm text-gray-400 mb-4">Supported formats: .xlsx, .xls</p>
            <input type="file" accept=".xlsx,.xls" onChange={handleBulkUpload} className="hidden" id="bulk-upload" />
            <label htmlFor="bulk-upload">
              <Button as="span" variant="secondary">Choose File</Button>
            </label>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> The Excel file should have columns: name, email, phone, password, address, state, district, city, pincode, type, timings, website
            </p>
          </div>

          <div className="flex justify-end">
            <Button variant="secondary" onClick={() => setShowBulkUploadModal(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
