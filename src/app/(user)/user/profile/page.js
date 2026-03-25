// src/app/(user)/user/profile/page.js
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  IoPerson,
  IoMail,
  IoCall,
  IoLocation,
  IoCalendar,
  IoAdd,
  IoCreate,
  IoTrash,
  IoLogOut,
  IoTime,
  IoCheckmarkCircle,
  IoCloseCircle,
} from 'react-icons/io5';
import { FaUserMd, FaHospital, FaUsers } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { PageLoader } from '@/components/ui/Spinner';
import { formatDate, formatDateTime, formatCurrency } from '@/lib/utils';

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

const genderOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

function ProfileContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'profile');
  const [consultations, setConsultations] = useState([]);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddFamilyModal, setShowAddFamilyModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [newFamilyMember, setNewFamilyMember] = useState({
    name: '',
    relation: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
  });

  const tabs = [
    { id: 'profile', label: 'My Profile', icon: IoPerson },
    { id: 'consultations', label: 'Consultations', icon: IoCalendar },
    { id: 'family', label: 'Family Members', icon: FaUsers },
  ];

  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    if (activeTab === 'consultations') {
      fetchConsultations();
    }
  }, [activeTab]);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/auth/me');
      const data = await response.json();

      if (response.ok) {
        setUser(data.user);
        setFamilyMembers(data.user.familyMembers || []);
        setFormData({
          name: data.user.name || '',
          email: data.user.email || '',
          phone: data.user.phone || '',
          address: data.user.address || '',
          dateOfBirth: data.user.dateOfBirth
            ? new Date(data.user.dateOfBirth).toISOString().split('T')[0]
            : '',
          gender: data.user.gender || '',
          bloodGroup: data.user.bloodGroup || '',
        });
      }
    } catch (error) {
      toast.error('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchConsultations = async () => {
    try {
      const response = await fetch('/api/consultations?limit=50');
      const data = await response.json();

      if (response.ok) {
        setConsultations(data.consultations);
      }
    } catch (error) {
      toast.error('Failed to fetch consultations');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/users/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to update profile');

      toast.success('Profile updated successfully');
      setIsEditing(false);
      fetchUserData();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddFamilyMember = async () => {
    try {
      const response = await fetch('/api/users/family-members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFamilyMember),
      });

      if (!response.ok) throw new Error('Failed to add family member');

      const data = await response.json();
      setFamilyMembers([...familyMembers, data.familyMember]);
      setShowAddFamilyModal(false);
      setNewFamilyMember({
        name: '',
        relation: '',
        phone: '',
        dateOfBirth: '',
        gender: '',
        bloodGroup: '',
      });
      toast.success('Family member added');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDeleteFamilyMember = async (memberId) => {
    if (!confirm('Are you sure you want to remove this family member?')) return;

    try {
      const response = await fetch(`/api/users/family-members/${memberId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete');

      setFamilyMembers(familyMembers.filter((m) => m.id !== memberId));
      toast.success('Family member removed');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleChangePassword = async (e) => {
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

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      toast.success('Logged out successfully');
      router.push('/login');
    } catch (error) {
      toast.error('Logout failed');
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

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center">
                <span className="text-4xl text-white font-bold">
                  {user?.name?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
                <p className="text-gray-500">{user?.email}</p>
                <p className="text-gray-500">{user?.phone}</p>
                <div className="flex items-center gap-3 mt-3">
                  <Badge variant="success">Active</Badge>
                  {user?.bloodGroup && (
                    <Badge variant="info">Blood Group: {user.bloodGroup}</Badge>
                  )}
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  onClick={() => setShowPasswordModal(true)}
                >
                  Change Password
                </Button>
                <Button variant="danger" icon={IoLogOut} onClick={handleLogout}>
                  Logout
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'profile' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  Personal Information
                </h2>
                {!isEditing && (
                  <Button
                    variant="secondary"
                    icon={IoCreate}
                    onClick={() => setIsEditing(true)}
                  >
                    Edit
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateProfile}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    disabled={!isEditing}
                    icon={IoPerson}
                  />
                  <Input
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    disabled={!isEditing}
                    icon={IoMail}
                  />
                  <Input
                    label="Phone"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    disabled={!isEditing}
                    icon={IoCall}
                  />
                  <Input
                    label="Date of Birth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) =>
                      setFormData({ ...formData, dateOfBirth: e.target.value })
                    }
                    disabled={!isEditing}
                  />
                  <Select
                    label="Gender"
                    options={genderOptions}
                    value={formData.gender}
                    onChange={(e) =>
                      setFormData({ ...formData, gender: e.target.value })
                    }
                    disabled={!isEditing}
                  />
                  <Select
                    label="Blood Group"
                    options={bloodGroups}
                    value={formData.bloodGroup}
                    onChange={(e) =>
                      setFormData({ ...formData, bloodGroup: e.target.value })
                    }
                    disabled={!isEditing}
                  />
                  <div className="md:col-span-2">
                    <Input
                      label="Address"
                      value={formData.address}
                      onChange={(e) =>
                        setFormData({ ...formData, address: e.target.value })
                      }
                      disabled={!isEditing}
                      icon={IoLocation}
                    />
                  </div>
                </div>

                {isEditing && (
                  <div className="flex justify-end gap-3 mt-6">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" isLoading={isSubmitting}>
                      Save Changes
                    </Button>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        )}

        {activeTab === 'consultations' && (
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-gray-900">
                Consultation History
              </h2>
            </CardHeader>
            <CardContent>
              {consultations.length > 0 ? (
                <div className="space-y-4">
                  {consultations.map((consultation) => (
                    <motion.div
                      key={consultation.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-50 rounded-xl gap-4"
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                            consultation.type === 'ONLINE'
                              ? 'bg-blue-100'
                              : 'bg-green-100'
                          }`}
                        >
                          {consultation.type === 'ONLINE' ? (
                            <IoTime className="w-6 h-6 text-blue-600" />
                          ) : (
                            <FaHospital className="w-6 h-6 text-green-600" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {consultation.hospital?.name}
                          </h3>
                          <p className="text-sm text-gray-500">
                            Dr. {consultation.doctor?.name} •{' '}
                            {consultation.doctor?.specializations?.[0]}
                          </p>
                          <p className="text-sm text-gray-400 mt-1">
                            {formatDateTime(consultation.dateTime)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          {getStatusBadge(consultation.status)}
                          <p className="text-sm text-gray-500 mt-1">
                            {consultation.type}
                          </p>
                        </div>
                        {consultation.meetLink && consultation.status === 'CONFIRMED' && (
                          <a
                            href={consultation.meetLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary"
                          >
                            Join Meet
                          </a>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <IoCalendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No Consultations Yet
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Book your first consultation to get started
                  </p>
                  <Button onClick={() => router.push('/user/hospitals')}>
                    Find Hospitals
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === 'family' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  Family Members
                </h2>
                <Button icon={IoAdd} onClick={() => setShowAddFamilyModal(true)}>
                  Add Member
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {familyMembers.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {familyMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                          <span className="text-indigo-600 font-semibold text-lg">
                            {member.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {member.name}
                          </h3>
                          <p className="text-sm text-gray-500">{member.relation}</p>
                          <p className="text-sm text-gray-400">{member.phone}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteFamilyMember(member.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <IoTrash className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FaUsers className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No Family Members
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Add family members to book appointments for them
                  </p>
                  <Button
                    icon={IoAdd}
                    onClick={() => setShowAddFamilyModal(true)}
                  >
                    Add Family Member
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Add Family Member Modal */}
      <Modal
        isOpen={showAddFamilyModal}
        onClose={() => setShowAddFamilyModal(false)}
        title="Add Family Member"
      >
        <div className="space-y-4">
          <Input
            label="Name"
            value={newFamilyMember.name}
            onChange={(e) =>
              setNewFamilyMember({ ...newFamilyMember, name: e.target.value })
            }
            required
          />
          <Select
            label="Relation"
            options={[
              { value: 'Spouse', label: 'Spouse' },
              { value: 'Child', label: 'Child' },
              { value: 'Parent', label: 'Parent' },
              { value: 'Sibling', label: 'Sibling' },
              { value: 'Other', label: 'Other' },
            ]}
            value={newFamilyMember.relation}
            onChange={(e) =>
              setNewFamilyMember({ ...newFamilyMember, relation: e.target.value })
            }
            required
          />
          <Input
            label="Phone"
            value={newFamilyMember.phone}
            onChange={(e) =>
              setNewFamilyMember({ ...newFamilyMember, phone: e.target.value })
            }
            required
          />
          <Input
            label="Date of Birth"
            type="date"
            value={newFamilyMember.dateOfBirth}
            onChange={(e) =>
              setNewFamilyMember({ ...newFamilyMember, dateOfBirth: e.target.value })
            }
          />
          <Select
            label="Gender"
            options={genderOptions}
            value={newFamilyMember.gender}
            onChange={(e) =>
              setNewFamilyMember({ ...newFamilyMember, gender: e.target.value })
            }
          />
          <Select
            label="Blood Group"
            options={bloodGroups}
            value={newFamilyMember.bloodGroup}
            onChange={(e) =>
              setNewFamilyMember({ ...newFamilyMember, bloodGroup: e.target.value })
            }
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowAddFamilyModal(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleAddFamilyMember}>Add Member</Button>
          </div>
        </div>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        title="Change Password"
      >
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            value={passwordData.currentPassword}
            onChange={(e) =>
              setPasswordData({ ...passwordData, currentPassword: e.target.value })
            }
            required
          />
          <Input
            label="New Password"
            type="password"
            value={passwordData.newPassword}
            onChange={(e) =>
              setPasswordData({ ...passwordData, newPassword: e.target.value })
            }
            required
          />
          <Input
            label="Confirm New Password"
            type="password"
            value={passwordData.confirmPassword}
            onChange={(e) =>
              setPasswordData({ ...passwordData, confirmPassword: e.target.value })
            }
            required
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

export default function UserProfilePage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ProfileContent />
    </Suspense>
  );
}