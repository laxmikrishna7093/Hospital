// src/app/(doctor-admin)/doctor/dashboard/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  IoCalendar,
  IoVideocam,
  IoTime,
  IoArrowForward,
  IoLink,
} from 'react-icons/io5';
import StatsCard from '@/components/ui/StatsCard';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/Spinner';
import { formatDateTime } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function DoctorDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalConsultations: 0,
    monthConsultations: 0,
    todayConsultations: 0,
  });
  const [upcomingOnline, setUpcomingOnline] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/doctor/dashboard');
      const data = await response.json();

      if (response.ok) {
        setStats(data.stats);
        setUpcomingOnline(data.upcomingOnlineConsultations);
      }
    } catch (error) {
      console.error('Dashboard fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyMeetLink = (link) => {
    navigator.clipboard.writeText(link);
    toast.success('Meet link copied');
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
      title: "This Month's Consultations",
      value: stats.monthConsultations,
      icon: IoTime,
      color: 'purple',
    },
    {
      title: "Today's Consultations",
      value: stats.todayConsultations,
      icon: IoVideocam,
      color: 'blue',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your consultations</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statsCards.map((stat, index) => (
          <StatsCard key={stat.title} {...stat} index={index} />
        ))}
      </div>

      {/* Upcoming Online Consultations */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              Upcoming Online Consultations
            </h3>
            <Link href="/doctor/online-consultations">
              <Button variant="ghost" size="sm" icon={IoArrowForward} iconPosition="right">
                View All
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {upcomingOnline.length > 0 ? (
            <div className="space-y-4">
              {upcomingOnline.map((consultation, index) => (
                <motion.div
                  key={consultation.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-50 rounded-xl gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                      <IoVideocam className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {consultation.user?.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatDateTime(consultation.dateTime)}
                      </p>
                      {consultation.description && (
                        <p className="text-sm text-gray-400 mt-1">
                          {consultation.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {consultation.meetLink && (
                      <>
                        <a
                          href={consultation.meetLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary"
                        >
                          Join Meet
                        </a>
                        <button
                          onClick={() => copyMeetLink(consultation.meetLink)}
                          className="p-2 hover:bg-gray-200 rounded-lg"
                        >
                          <IoLink className="w-5 h-5 text-gray-400" />
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <IoVideocam className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No upcoming online consultations</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}