// src/app/(super-admin)/super-admin/revenue/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IoCash,
  IoWallet,
  IoCheckmarkCircle,
  IoTime,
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
import StatsCard from '@/components/ui/StatsCard';
import SearchBar from '@/components/ui/SearchBar';
import { PageLoader } from '@/components/ui/Spinner';
import { formatCurrency, formatDate } from '@/lib/utils';

const statusOptions = [
  { value: '', label: 'All' },
  { value: 'PENDING', label: 'Unsettled' },
  { value: 'SETTLED', label: 'Settled' },
];

export default function RevenuePage() {
  const [loading, setLoading] = useState(true);
  const [settlements, setSettlements] = useState([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    weekRevenue: 0,
    lastSettledDate: null,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchRevenue();
  }, [pagination.page, statusFilter, search]);

  const fetchRevenue = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        status: statusFilter,
        search,
      });

      const response = await fetch(`/api/revenue?${params}`);
      const data = await response.json();

      if (response.ok) {
        setSettlements(data.settlements);
        setStats(data.stats);
        setPagination((prev) => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages,
        }));
      }
    } catch (error) {
      toast.error('Failed to fetch revenue data');
    } finally {
      setLoading(false);
    }
  };

  const handleSettle = async (settlementId) => {
    try {
      const response = await fetch(`/api/revenue/${settlementId}/settle`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to settle');
      }

      toast.success('Settlement completed');
      fetchRevenue();
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (loading && settlements.length === 0) return <PageLoader />;

  const statsCards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: IoCash,
      color: 'green',
    },
    {
      title: 'This Week Revenue',
      value: formatCurrency(stats.weekRevenue),
      icon: IoWallet,
      color: 'indigo',
    },
    {
      title: 'This Week Payable',
      value: formatCurrency(stats.weekRevenue * 0.9), // 90% to hospitals
      icon: IoCheckmarkCircle,
      color: 'purple',
    },
    {
      title: 'Last Settled Date',
      value: stats.lastSettledDate ? formatDate(stats.lastSettledDate) : 'N/A',
      icon: IoTime,
      color: 'blue',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Revenue Management</h1>
        <p className="text-gray-500 mt-1">
          Manage hospital settlements and revenue tracking
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <StatsCard key={stat.title} {...stat} index={index} />
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <SearchBar
              placeholder="Search by hospital name..."
              value={search}
              onChange={setSearch}
              onClear={() => setSearch('')}
            />
          </div>
          <Select
            options={statusOptions}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-48"
          />
        </div>
      </div>

      {/* Settlements Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <Table>
          <TableHead>
            <tr>
              <TableHeader>S.No</TableHeader>
              <TableHeader>Hospital</TableHeader>
              <TableHeader>Week Period</TableHeader>
              <TableHeader>Amount</TableHeader>
              <TableHeader>Status</TableHeader>
              <TableHeader>Settled At</TableHeader>
              <TableHeader>Actions</TableHeader>
            </tr>
          </TableHead>
          <TableBody>
            {settlements.map((settlement, index) => (
              <TableRow key={settlement.id} index={index}>
                <TableCell>
                  {(pagination.page - 1) * pagination.limit + index + 1}
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium">{settlement.hospital?.name}</p>
                    <p className="text-sm text-gray-500">
                      {settlement.hospital?.hospitalId}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  {formatDate(settlement.weekStart)} - {formatDate(settlement.weekEnd)}
                </TableCell>
                <TableCell className="font-semibold">
                  {formatCurrency(settlement.amount)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={settlement.status === 'SETTLED' ? 'success' : 'warning'}
                  >
                    {settlement.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {settlement.settledAt
                    ? formatDate(settlement.settledAt)
                    : '-'}
                </TableCell>
                <TableCell>
                  {settlement.status === 'PENDING' && (
                    <Button
                      size="sm"
                      onClick={() => handleSettle(settlement.id)}
                    >
                      Settle
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {settlements.length === 0 && (
          <div className="text-center py-12">
            <IoCash className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No settlements found</p>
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