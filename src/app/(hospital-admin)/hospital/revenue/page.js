'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IoCash,
  IoCheckmarkCircle,
  IoTime,
  IoTrendingUp,
  IoDownload,
  IoPrint,
  IoCalendar,
  IoWallet,
} from 'react-icons/io5';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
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
import StatsCard from '@/components/ui/StatsCard';
import { TableLoader } from '@/components/ui/Spinner';
import { formatDate, formatDateTime } from '@/lib/utils';

const TABS = ['Overview', 'Payments', 'Settlements', 'Weekly Revenue'];

const settlementStatusVariant = {
  PENDING: 'warning',
  SETTLED: 'success',
  PROCESSING: 'info',
};

export default function HospitalRevenuePage() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Overview');
  const [data, setData] = useState({
    revenues: [],
    settlements: [],
    payments: [],
    monthlyData: [],
    stats: {
      totalRevenue: 0,
      totalSettled: 0,
      pendingSettlement: 0,
      currentWeekRevenue: 0,
      totalPayments: 0,
    },
  });
  const [year, setYear] = useState(new Date().getFullYear());
  const [paymentPage, setPaymentPage] = useState(1);
  const LIMIT = 10;

  useEffect(() => {
    fetchRevenue();
  }, [year]);

  const fetchRevenue = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/revenue?year=${year}`);
      const result = await response.json();
      if (response.ok) {
        setData(result);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to fetch revenue data');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const exportData = data.payments.map((p, i) => ({
      'S.No': i + 1,
      'Payment ID': p.paymentId,
      'Consultation ID': p.consultation?.consultationId,
      'Patient': p.consultation?.user?.name,
      'Doctor': `Dr. ${p.consultation?.doctor?.name}`,
      'Type': p.consultation?.type,
      'Amount': `₹${p.amount}`,
      'Status': p.status,
      'Date': formatDateTime(p.createdAt),
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Revenue');
    XLSX.writeFile(wb, `revenue_${year}.xlsx`);
    toast.success('Exported successfully');
  };

  const paginatedPayments = data.payments.slice(
    (paymentPage - 1) * LIMIT,
    paymentPage * LIMIT
  );
  const totalPaymentPages = Math.ceil(data.payments.length / LIMIT);

  const statsCards = [
    {
      title: 'Total Revenue',
      value: `₹${data.stats.totalRevenue.toLocaleString()}`,
      icon: IoCash,
      color: 'indigo',
    },
    {
      title: 'This Week',
      value: `₹${data.stats.currentWeekRevenue.toLocaleString()}`,
      icon: IoTrendingUp,
      color: 'green',
    },
    {
      title: 'Total Settled',
      value: `₹${data.stats.totalSettled.toLocaleString()}`,
      icon: IoCheckmarkCircle,
      color: 'blue',
    },
    {
      title: 'Pending Settlement',
      value: `₹${data.stats.pendingSettlement.toLocaleString()}`,
      icon: IoTime,
      color: 'yellow',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Revenue</h1>
          <p className="text-gray-500 mt-1">Earnings, payments & settlements</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Year Selector */}
          <select
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
            className="input w-32"
          >
            {[2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <Button variant="secondary" icon={IoPrint} onClick={() => window.print()}>Print</Button>
          <Button variant="secondary" icon={IoDownload} onClick={handleExport}>Export</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <StatsCard key={stat.title} {...stat} index={index} />
        ))}
      </div>

      {/* Monthly Revenue Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">
          Monthly Revenue — {year}
        </h2>
        {loading ? (
          <div className="h-48 flex items-center justify-center text-gray-400">Loading...</div>
        ) : (
          <div className="flex items-end gap-2 h-48">
            {data.monthlyData.map((m, i) => {
              const maxRevenue = Math.max(...data.monthlyData.map((x) => x.revenue), 1);
              const heightPct = (m.revenue / maxRevenue) * 100;
              const isCurrentMonth = i === new Date().getMonth() && year === new Date().getFullYear();
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="relative w-full flex justify-center">
                    {/* Tooltip */}
                    <div className="absolute -top-8 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                      ₹{m.revenue.toLocaleString()}
                    </div>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={{ duration: 0.5, delay: i * 0.05 }}
                      className={`w-full rounded-t-lg min-h-[4px] ${
                        isCurrentMonth
                          ? 'bg-indigo-600'
                          : m.revenue > 0
                          ? 'bg-indigo-200 hover:bg-indigo-400'
                          : 'bg-gray-100'
                      } transition-colors cursor-pointer`}
                      style={{ height: `${Math.max(heightPct, 2)}%` }}
                    />
                  </div>
                  <p className={`text-xs ${isCurrentMonth ? 'font-bold text-indigo-600' : 'text-gray-500'}`}>
                    {m.month}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
                activeTab === tab
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'Overview' && (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Revenue Summary</h3>
              {[
                { label: 'Total Revenue (All Time)', value: `₹${data.stats.totalRevenue.toLocaleString()}`, color: 'text-indigo-600' },
                { label: 'This Week', value: `₹${data.stats.currentWeekRevenue.toLocaleString()}`, color: 'text-green-600' },
                { label: 'Total Payments Received', value: data.stats.totalPayments, color: 'text-blue-600' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-600">{item.label}</p>
                  <p className={`font-bold text-lg ${item.color}`}>{item.value}</p>
                </div>
              ))}
            </div>
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Settlement Summary</h3>
              {[
                { label: 'Total Settled', value: `₹${data.stats.totalSettled.toLocaleString()}`, color: 'text-green-600' },
                { label: 'Pending Settlement', value: `₹${data.stats.pendingSettlement.toLocaleString()}`, color: 'text-yellow-600' },
                { label: 'Total Settlements', value: data.settlements.length, color: 'text-gray-700' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-600">{item.label}</p>
                  <p className={`font-bold text-lg ${item.color}`}>{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === 'Payments' && (
          <>
            {loading ? (
              <TableLoader rows={10} cols={6} />
            ) : (
              <>
                <Table>
                  <TableHead>
                    <tr>
                      <TableHeader>S.No</TableHeader>
                      <TableHeader>Payment ID</TableHeader>
                      <TableHeader>Patient</TableHeader>
                      <TableHeader>Doctor</TableHeader>
                      <TableHeader>Type</TableHeader>
                      <TableHeader>Amount</TableHeader>
                      <TableHeader>Date</TableHeader>
                      <TableHeader>Status</TableHeader>
                    </tr>
                  </TableHead>
                  <TableBody>
                    {paginatedPayments.map((payment, index) => (
                      <TableRow key={payment.id} index={index}>
                        <TableCell>{(paymentPage - 1) * LIMIT + index + 1}</TableCell>
                        <TableCell className="font-medium text-indigo-600">
                          {payment.paymentId}
                        </TableCell>
                        <TableCell>{payment.consultation?.user?.name || '-'}</TableCell>
                        <TableCell>Dr. {payment.consultation?.doctor?.name || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={payment.consultation?.type === 'ONLINE' ? 'info' : 'success'}>
                            {payment.consultation?.type || '-'}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-semibold text-green-600">
                          ₹{payment.amount}
                        </TableCell>
                        <TableCell>{formatDateTime(payment.createdAt)}</TableCell>
                        <TableCell>
                          <Badge variant="success">{payment.status}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {data.payments.length === 0 && (
                  <div className="text-center py-12">
                    <IoWallet className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No payments found</p>
                  </div>
                )}
                {totalPaymentPages > 1 && (
                  <div className="p-4">
                    <Pagination
                      currentPage={paymentPage}
                      totalPages={totalPaymentPages}
                      onPageChange={setPaymentPage}
                    />
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* Settlements Tab */}
        {activeTab === 'Settlements' && (
          <>
            {loading ? (
              <TableLoader rows={10} cols={6} />
            ) : (
              <>
                <Table>
                  <TableHead>
                    <tr>
                      <TableHeader>S.No</TableHeader>
                      <TableHeader>Week</TableHeader>
                      <TableHeader>Amount</TableHeader>
                      <TableHeader>Status</TableHeader>
                      <TableHeader>Transaction ID</TableHeader>
                      <TableHeader>Settled At</TableHeader>
                    </tr>
                  </TableHead>
                  <TableBody>
                    {data.settlements.map((settlement, index) => (
                      <TableRow key={settlement.id} index={index}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          <p className="font-medium">{formatDate(settlement.weekStart)}</p>
                          <p className="text-sm text-gray-500">to {formatDate(settlement.weekEnd)}</p>
                        </TableCell>
                        <TableCell className="font-semibold text-indigo-600">
                          ₹{settlement.amount.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant={settlementStatusVariant[settlement.status] || 'info'}>
                            {settlement.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {settlement.transactionId || (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {settlement.settledAt ? formatDateTime(settlement.settledAt) : (
                            <span className="text-gray-400">Pending</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {data.settlements.length === 0 && (
                  <div className="text-center py-12">
                    <IoCash className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No settlements yet</p>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* Weekly Revenue Tab */}
        {activeTab === 'Weekly Revenue' && (
          <>
            {loading ? (
              <TableLoader rows={10} cols={4} />
            ) : (
              <>
                <Table>
                  <TableHead>
                    <tr>
                      <TableHeader>S.No</TableHeader>
                      <TableHeader>Week Start</TableHeader>
                      <TableHeader>Week End</TableHeader>
                      <TableHeader>Amount</TableHeader>
                      <TableHeader>Created At</TableHeader>
                    </tr>
                  </TableHead>
                  <TableBody>
                    {[...data.revenues].reverse().map((revenue, index) => (
                      <TableRow key={revenue.id} index={index}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{formatDate(revenue.weekStart)}</TableCell>
                        <TableCell>{formatDate(revenue.weekEnd)}</TableCell>
                        <TableCell className="font-semibold text-green-600">
                          ₹{revenue.amount.toLocaleString()}
                        </TableCell>
                        <TableCell>{formatDate(revenue.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {data.revenues.length === 0 && (
                  <div className="text-center py-12">
                    <IoCalendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No weekly revenue records found</p>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
