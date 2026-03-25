// src/app/(super-admin)/super-admin/users/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IoSearch,
  IoEye,
  IoPeople,
  IoCheckmarkCircle,
  IoCloseCircle,
} from 'react-icons/io5';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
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
import SearchBar from '@/components/ui/SearchBar';
import { PageLoader } from '@/components/ui/Spinner';
import { formatDate } from '@/lib/utils';

export default function UsersPage() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [search, setSearch] = useState('');
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, [pagination.page, search]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        search,
      });

      const response = await fetch(`/api/users?${params}`);
      const data = await response.json();

      if (response.ok) {
        setUsers(data.users);
        setStats(data.stats);
        setPagination((prev) => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages,
        }));
      }
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleViewUser = async (userId) => {
    try {
      const response = await fetch(`/api/users/${userId}`);
      const data = await response.json();

      if (response.ok) {
        setSelectedUser(data.user);
        setShowViewModal(true);
      }
    } catch (error) {
      toast.error('Failed to fetch user details');
    }
  };

  if (loading && users.length === 0) return <PageLoader />;

  const statsCards = [
    {
      title: 'Total Users',
      value: stats.total,
      icon: IoPeople,
      color: 'indigo',
    },
    {
      title: 'Active Users',
      value: stats.active,
      icon: IoCheckmarkCircle,
      color: 'green',
    },
    {
      title: 'Inactive Users',
      value: stats.inactive,
      icon: IoCloseCircle,
      color: 'red',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <p className="text-gray-500 mt-1">Manage registered patients</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statsCards.map((stat, index) => (
          <StatsCard key={stat.title} {...stat} index={index} />
        ))}
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <SearchBar
          placeholder="Search by user name or ID..."
          value={search}
          onChange={setSearch}
          onClear={() => setSearch('')}
        />
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <Table>
          <TableHead>
            <tr>
              <TableHeader>S.No</TableHeader>
              <TableHeader>User ID</TableHeader>
              <TableHeader>Name</TableHeader>
              <TableHeader>Phone</TableHeader>
              <TableHeader>Total Consultations</TableHeader>
              <TableHeader>Last Consultation</TableHeader>
              <TableHeader>Status</TableHeader>
              <TableHeader>Actions</TableHeader>
            </tr>
          </TableHead>
          <TableBody>
            {users.map((user, index) => (
              <TableRow key={user.id} index={index}>
                <TableCell>
                  {(pagination.page - 1) * pagination.limit + index + 1}
                </TableCell>
                <TableCell className="font-medium">{user.id.slice(-8).toUpperCase()}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                      <span className="text-indigo-600 font-semibold">
                        {user.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{user.phone}</TableCell>
                <TableCell>{user._count?.consultations || 0}</TableCell>
                <TableCell>
                  {user.lastConsultation
                    ? formatDate(user.lastConsultation)
                    : '-'}
                </TableCell>
                <TableCell>
                  <Badge variant={user.isActive ? 'success' : 'danger'}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={IoEye}
                    onClick={() => handleViewUser(user.id)}
                  >
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {users.length === 0 && (
          <div className="text-center py-12">
            <IoPeople className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No users found</p>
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

      {/* View User Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setSelectedUser(null);
        }}
        title="User Details"
        size="lg"
      >
        {selectedUser && (
          <div className="space-y-6">
            {/* User Info */}
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center">
                <span className="text-3xl text-white font-bold">
                  {selectedUser.name.charAt(0)}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900">
                  {selectedUser.name}
                </h3>
                <p className="text-gray-500">{selectedUser.email}</p>
                <p className="text-gray-500">{selectedUser.phone}</p>
                <Badge
                  variant={selectedUser.isActive ? 'success' : 'danger'}
                  className="mt-2"
                >
                  {selectedUser.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>

            {/* User Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Gender</p>
                <p className="font-medium">{selectedUser.gender || '-'}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Blood Group</p>
                <p className="font-medium">{selectedUser.bloodGroup || '-'}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Date of Birth</p>
                <p className="font-medium">
                  {selectedUser.dateOfBirth
                    ? formatDate(selectedUser.dateOfBirth)
                    : '-'}
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Last Login</p>
                <p className="font-medium">
                  {selectedUser.lastLogin
                    ? formatDate(selectedUser.lastLogin)
                    : '-'}
                </p>
              </div>
            </div>

            {/* Consultation History */}
            {selectedUser.consultations && selectedUser.consultations.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold mb-4">
                  Consultation History ({selectedUser.consultations.length})
                </h4>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {selectedUser.consultations.map((consultation) => (
                    <div
                      key={consultation.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium">
                          {consultation.hospital?.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          Dr. {consultation.doctor?.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatDate(consultation.dateTime)}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge
                          variant={
                            consultation.status === 'COMPLETED'
                              ? 'success'
                              : consultation.status === 'CANCELLED'
                              ? 'danger'
                              : consultation.status === 'RESCHEDULED'
                              ? 'warning'
                              : 'info'
                          }
                        >
                          {consultation.status}
                        </Badge>
                        <p className="text-sm text-gray-500 mt-1">
                          {consultation.type}
                        </p>
                        {consultation.statusChangedBy && (
                          <p className="text-xs text-gray-400">
                            Changed by: {consultation.statusChangedBy}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <Button
                variant="secondary"
                onClick={() => setShowViewModal(false)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}