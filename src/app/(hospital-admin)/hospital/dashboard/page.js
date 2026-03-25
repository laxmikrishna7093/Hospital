// src/app/(hospital-admin)/hospital/dashboard/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  IoCalendar,
  IoCheckmarkCircle,
  IoCloseCircle,
  IoRefresh,
  IoTime,
  IoVideocam,
  IoArrowForward,
} from 'react-icons/io5';
import { FaUserMd, FaUsers } from 'react-icons/fa';
import StatsCard from '@/components/ui/StatsCard';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/Spinner';
import { formatDateTime } from '@/lib/utils';

export default function HospitalDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalConsultations: 0,
    todayConsultations: 0,
    completedConsultations: 0,
    pendingConsultations: 0,
    totalDoctors: 0,
    onlineConsultations: 0,
  });
  const [upcomingConsultations, setUpcomingConsultations] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/hospital/dashboard');
      const data = await response.json();

      if (response.ok) {
        setStats(data.stats);
        setUpcomingConsultations(data.upcomingConsultations);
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
      title: 'Total Consultations',
      value: stats.totalConsultations,
      icon: IoCalendar,
      color: 'indigo',
    },
    {
      title: "Today's Consultations",
      value: stats.todayConsultations,
      icon: IoTime,
      color: 'blue',
    },
    {
      title: 'Completed',
      value: stats.completedConsultations,
      icon: IoCheckmarkCircle,
      color: 'green',
    },
    {
      title: 'Pending',
      value: stats.pendingConsultations,
      icon: IoRefresh,
      color: 'yellow',
    },
    {
      title: 'Total Doctors',
      value: stats.totalDoctors,
      icon: FaUserMd,
      color: 'purple',
    },
    {
      title: 'Online Consultations',
      value: stats.onlineConsultations,
      icon: IoVideocam,
      color: 'red',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your hospital</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {statsCards.map((stat, index) => (
          <StatsCard key={stat.title} {...stat} index={index} />
        ))}
      </div>

      {/* Upcoming Consultations */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              Upcoming Consultations
            </h3>
            <Link href="/hospital/consultations">
              <Button variant="ghost" size="sm" icon={IoArrowForward} iconPosition="right">
                View All
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {upcomingConsultations.length > 0 ? (
            <div className="space-y-4">
              {upcomingConsultations.map((consultation, index) => (
                <motion.div
                  key={consultation.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                      <span className="text-indigo-600 font-semibold text-lg">
                        {consultation.user?.name?.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {consultation.user?.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        Dr. {consultation.doctor?.name} •{' '}
                        {consultation.doctor?.specializations?.[0]}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">
                      {formatDateTime(consultation.dateTime)}
                    </p>
                    <Badge
                      variant={consultation.type === 'ONLINE' ? 'info' : 'success'}
                    >
                      {consultation.type}
                    </Badge>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <IoCalendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No upcoming consultations</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}