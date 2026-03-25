// src/app/(super-admin)/super-admin/dashboard/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IoMedical,
  IoCalendar,
  IoCheckmarkCircle,
  IoCloseCircle,
  IoRefresh,
  IoTrendingUp,
} from 'react-icons/io5';
import { FaHospital, FaUserMd, FaUsers } from 'react-icons/fa';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import StatsCard from '@/components/ui/StatsCard';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import { PageLoader } from '@/components/ui/Spinner';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b'];

export default function SuperAdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalHospitals: 0,
    totalConsultationsMonth: 0,
    totalConsultationsToday: 0,
    totalAccepted: 0,
    totalDeclined: 0,
    totalRescheduled: 0,
    totalUsers: 0,
    totalDoctors: 0,
  });
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/super-admin/dashboard');
      const data = await response.json();
      if (response.ok) {
        setStats(data.stats);
        setChartData(data.chartData);
      }
    } catch (error) {
      console.error('Dashboard fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <PageLoader />;

  const statsCards = [
    {
      title: 'Total Hospitals',
      value: stats.totalHospitals,
      icon: FaHospital,
      color: 'indigo',
      trend: 'up',
      trendValue: 12,
    },
    {
      title: 'Consultations This Month',
      value: stats.totalConsultationsMonth,
      icon: IoCalendar,
      color: 'purple',
      trend: 'up',
      trendValue: 8,
    },
    {
      title: 'Today\'s Consultations',
      value: stats.totalConsultationsToday,
      icon: IoMedical,
      color: 'blue',
    },
    {
      title: 'Accepted',
      value: stats.totalAccepted,
      icon: IoCheckmarkCircle,
      color: 'green',
    },
    {
      title: 'Declined',
      value: stats.totalDeclined,
      icon: IoCloseCircle,
      color: 'red',
    },
    {
      title: 'Rescheduled',
      value: stats.totalRescheduled,
      icon: IoRefresh,
      color: 'yellow',
    },
  ];

  const pieData = [
    { name: 'Accepted', value: stats.totalAccepted },
    { name: 'Declined', value: stats.totalDeclined },
    { name: 'Rescheduled', value: stats.totalRescheduled },
    { name: 'Pending', value: stats.totalConsultationsMonth - stats.totalAccepted - stats.totalDeclined - stats.totalRescheduled },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your hospital management system</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {statsCards.map((stat, index) => (
          <StatsCard key={stat.title} {...stat} index={index} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Area Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Consultation Trends</h3>
              <div className="flex items-center gap-2 text-sm text-green-600">
                <IoTrendingUp className="w-4 h-4" />
                <span>+12% from last month</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorConsultations" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="consultations"
                    stroke="#6366f1"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorConsultations)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Consultation Status</h3>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-4">
              {pieData.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[index] }}
                  />
                  <span className="text-sm text-gray-600">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Total Users</h3>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="p-4 bg-blue-50 rounded-2xl">
                <FaUsers className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
                <p className="text-gray-500">Registered patients</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Total Doctors</h3>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="p-4 bg-green-50 rounded-2xl">
                <FaUserMd className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{stats.totalDoctors}</p>
                <p className="text-gray-500">Active doctors</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}