// src/app/(hospital-admin)/hospital/profile/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IoSave,
  IoCamera,
  IoLockClosed,
  IoBusiness,
  IoCall,
  IoMail,
  IoLocation,
  IoTime,
  IoCard,
} from 'react-icons/io5';
import { FaHospital } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import Toggle from '@/components/ui/Toggle';
import { PageLoader } from '@/components/ui/Spinner';

const hospitalTypes = [
  { value: 'MULTI_SPECIALITY', label: 'Multi Speciality' },
  { value: 'NORMAL', label: 'Normal' },
  { value: 'CLINIC', label: 'Clinic' },
];

export default function HospitalProfilePage() {
  const [loading, setLoading] = useState(true);
  const [hospital, setHospital] = useState(null);
  const [formData, setFormData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [facilities, setFacilities] = useState([]);
  const [newFacility, setNewFacility] = useState('');

  useEffect(() => {
    fetchHospital();
  }, []);

  const fetchHospital = async () => {
    try {
      const response = await fetch('/api/auth/me');
      const data = await response.json();

      if (response.ok) {
        setHospital(data.user);
        setFormData({
          name: data.user.name || '',
          email: data.user.email || '',
          phone: data.user.phone || '',
          address: data.user.address || '',
          locationLink: data.user.locationLink || '',
          website: data.user.website || '',
          description: data.user.description || '',
          type: data.user.type || '',
          emergencyService: data.user.emergencyService || false,
          onlineConsultation: data.user.onlineConsultation || false,
        });
        setFacilities(data.user.facilities || []);
      }
    } catch (error) {
      console.error('Fetch hospital error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/hospitals/${hospital.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, facilities }),
      });

      if (!response.ok) throw new Error('Failed to update');

      toast.success('Profile updated successfully');
      fetchHospital();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(passwordData),
      });

      if (!response.ok) throw new Error('Failed to change password');

      toast.success('Password changed successfully');
      setShowPasswordModal(false);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      toast.error(error.message);
    }
  };

  const addFacility = () => {
    if (newFacility && !facilities.includes(newFacility)) {
      setFacilities([...facilities, newFacility]);
      setNewFacility('');
    }
  };

  const removeFacility = (facility) => {
    setFacilities(facilities.filter((f) => f !== facility));
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Hospital Profile</h1>
        <p className="text-gray-500 mt-1">Manage your hospital information</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-6 mb-6">
              <div className="w-24 h-24 rounded-xl bg-gradient-to-r from-green-500 to-teal-600 flex items-center justify-center">
                <FaHospital className="w-12 h-12 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900">{hospital?.name}</h3>
                <p className="text-gray-500">{hospital?.hospitalId}</p>
                <Button variant="secondary" size="sm" icon={IoCamera} className="mt-2">
                  Change Logo
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Hospital Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                icon={IoBusiness}
              />
              <Input
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                icon={IoMail}
              />
              <Input
                label="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                icon={IoCall}
              />
              <Select
                label="Hospital Type"
                name="type"
                options={hospitalTypes}
                value={formData.type}
                onChange={handleChange}
              />
              <Input
                label="Website"
                name="website"
                value={formData.website}
                onChange={handleChange}
              />
              <Input
                label="Location Link (Google Maps)"
                name="locationLink"
                value={formData.locationLink}
                onChange={handleChange}
                icon={IoLocation}
              />
            </div>

            <div className="mt-4">
              <Input
                label="Address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                icon={IoLocation}
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="input"
                placeholder="Describe your hospital..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Services */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Services</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Toggle
                label="Emergency Service"
                description="Accept emergency alerts from patients"
                enabled={formData.emergencyService}
                onChange={(value) => handleToggleChange('emergencyService', value)}
              />
              <Toggle
                label="Online Consultation"
                description="Offer video consultations"
                enabled={formData.onlineConsultation}
                onChange={(value) => handleToggleChange('onlineConsultation', value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Facilities */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Facilities</h3>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Add a facility (e.g., ICU, Pharmacy, etc.)"
                value={newFacility}
                onChange={(e) => setNewFacility(e.target.value)}
                className="flex-1"
              />
              <Button type="button" onClick={addFacility}>
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {facilities.map((facility) => (
                <motion.span
                  key={facility}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm"
                >
                  {facility}
                  <button
                    type="button"
                    onClick={() => removeFacility(facility)}
                    className="hover:text-indigo-900"
                  >
                    ×
                  </button>
                </motion.span>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Bank Details */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Bank Details</h3>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Account Holder Name"
                name="accountHolderName"
                placeholder="Enter account holder name"
                icon={IoCard}
              />
              <Input
                label="Account Number"
                name="accountNumber"
                placeholder="Enter account number"
              />
              <Input label="IFSC Code" name="ifscCode" placeholder="Enter IFSC code" />
              <Input label="Bank Name" name="bankName" placeholder="Enter bank name" />
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-between">
          <Button
            type="button"
            variant="secondary"
            icon={IoLockClosed}
            onClick={() => setShowPasswordModal(true)}
          >
            Change Password
          </Button>
          <Button type="submit" isLoading={isSubmitting} icon={IoSave}>
            Save Changes
          </Button>
        </div>
      </form>

      {/* Change Password Modal */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        title="Change Password"
      >
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            value={passwordData.currentPassword}
            onChange={(e) =>
              setPasswordData((prev) => ({
                ...prev,
                currentPassword: e.target.value,
              }))
            }
          />
          <Input
            label="New Password"
            type="password"
            value={passwordData.newPassword}
            onChange={(e) =>
              setPasswordData((prev) => ({
                ...prev,
                newPassword: e.target.value,
              }))
            }
          />
          <Input
            label="Confirm New Password"
            type="password"
            value={passwordData.confirmPassword}
            onChange={(e) =>
              setPasswordData((prev) => ({
                ...prev,
                confirmPassword: e.target.value,
              }))
            }
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowPasswordModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Change Password</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}