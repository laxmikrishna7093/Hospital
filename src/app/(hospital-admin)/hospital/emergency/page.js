// src/app/(hospital-admin)/hospital/emergency/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IoAlertCircle,
  IoLocation,
  IoCall,
  IoCheckmarkCircle,
  IoRefresh,
} from 'react-icons/io5';
import toast from 'react-hot-toast';
import Toggle from '@/components/ui/Toggle';
import Button from '@/components/ui/Button';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { PageLoader } from '@/components/ui/Spinner';
import { formatDateTime } from '@/lib/utils';

export default function EmergencyPage() {
  const [loading, setLoading] = useState(true);
  const [emergencyEnabled, setEmergencyEnabled] = useState(false);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    fetchEmergencyStatus();
    fetchAlerts();

    // Poll for new alerts every 10 seconds
    const interval = setInterval(fetchAlerts, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchEmergencyStatus = async () => {
    try {
      const response = await fetch('/api/auth/me');
      const data = await response.json();

      if (response.ok) {
        setEmergencyEnabled(data.user.emergencyService || false);
      }
    } catch (error) {
      console.error('Fetch status error:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      const response = await fetch('/api/emergency');
      const data = await response.json();

      if (response.ok) {
        setAlerts(data.alerts);
      }
    } catch (error) {
      console.error('Fetch alerts error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleEmergencyService = async (enabled) => {
    try {
      const response = await fetch('/api/hospital/emergency-toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled }),
      });

      if (!response.ok) throw new Error('Failed to update');

      setEmergencyEnabled(enabled);
      toast.success(
        enabled
          ? 'Emergency service enabled'
          : 'Emergency service disabled'
      );
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleAccept = async (alertId) => {
    try {
      const response = await fetch('/api/emergency', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertId, status: 'ACCEPTED' }),
      });

      if (!response.ok) throw new Error('Failed to accept');

      toast.success('Alert accepted');
      fetchAlerts();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleAttended = async (alertId) => {
    try {
      const response = await fetch('/api/emergency', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertId, status: 'ATTENDED' }),
      });

      if (!response.ok) throw new Error('Failed to update');

      toast.success('Marked as attended');
      fetchAlerts();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const openInMaps = (latitude, longitude) => {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`,
      '_blank'
    );
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Emergency Services</h1>
          <p className="text-gray-500 mt-1">Manage emergency alerts and services</p>
        </div>
        <Button
          variant="secondary"
          icon={IoRefresh}
          onClick={fetchAlerts}
        >
          Refresh
        </Button>
      </div>

      {/* Emergency Toggle */}
      <Card>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                  emergencyEnabled ? 'bg-red-100' : 'bg-gray-100'
                }`}
              >
                <IoAlertCircle
                  className={`w-8 h-8 ${
                    emergencyEnabled ? 'text-red-600' : 'text-gray-400'
                  }`}
                />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Emergency Service Status
                </h3>
                <p className="text-gray-500">
                  {emergencyEnabled
                    ? 'Currently accepting emergency alerts'
                    : 'Emergency service is disabled'}
                </p>
              </div>
            </div>
            <Toggle
              enabled={emergencyEnabled}
              onChange={toggleEmergencyService}
            />
          </div>
        </CardContent>
      </Card>

      {/* Emergency Alerts */}
      {emergencyEnabled && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Active Alerts ({alerts.length})
          </h2>

          <AnimatePresence>
            {alerts.length > 0 ? (
              alerts.map((alert, index) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="border-l-4 border-l-red-500">
                    <CardContent>
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ repeat: Infinity, duration: 1 }}
                            className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0"
                          >
                            <IoAlertCircle className="w-6 h-6 text-red-600" />
                          </motion.div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-gray-900">
                                {alert.user?.name}
                              </h3>
                              <Badge variant="danger">EMERGENCY</Badge>
                            </div>
                            <p className="text-gray-500 flex items-center gap-2 mt-1">
                              <IoCall className="w-4 h-4" />
                              {alert.user?.phone}
                            </p>
                            <p className="text-gray-500 flex items-center gap-2 mt-1">
                              <IoLocation className="w-4 h-4" />
                              {alert.address || 'Location available'}
                            </p>
                            <p className="text-sm text-gray-400 mt-2">
                              Received: {formatDateTime(alert.createdAt)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <Button
                            variant="secondary"
                            icon={IoLocation}
                            onClick={() =>
                              openInMaps(alert.latitude, alert.longitude)
                            }
                          >
                            Get Directions
                          </Button>
                          {alert.status === 'ALERTED' && (
                            <Button
                              variant="primary"
                              onClick={() => handleAccept(alert.id)}
                            >
                              Accept
                            </Button>
                          )}
                          {alert.status === 'ACCEPTED' && (
                            <Button
                              variant="success"
                              icon={IoCheckmarkCircle}
                              onClick={() => handleAttended(alert.id)}
                            >
                              Mark Attended
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            ) : (
              <Card>
                <CardContent>
                  <div className="text-center py-12">
                    <IoAlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No Active Alerts
                    </h3>
                    <p className="text-gray-500">
                      Emergency alerts will appear here when patients send them
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}