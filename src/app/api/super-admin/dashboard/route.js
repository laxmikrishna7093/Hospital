// src/app/api/super-admin/dashboard/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { startOfMonth, endOfMonth, startOfDay, endOfDay, subMonths, format } from 'date-fns';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const today = new Date();
    const monthStart = startOfMonth(today);
    const monthEnd = endOfMonth(today);
    const dayStart = startOfDay(today);
    const dayEnd = endOfDay(today);

    const [
      totalHospitals,
      totalConsultationsMonth,
      totalConsultationsToday,
      totalAccepted,
      totalDeclined,
      totalRescheduled,
      totalUsers,
      totalDoctors,
    ] = await Promise.all([
      prisma.hospital.count(),
      prisma.consultation.count({
        where: { dateTime: { gte: monthStart, lte: monthEnd } },
      }),
      prisma.consultation.count({
        where: { dateTime: { gte: dayStart, lte: dayEnd } },
      }),
      prisma.consultation.count({ where: { status: 'CONFIRMED' } }),
      prisma.consultation.count({ where: { status: 'CANCELLED' } }),
      prisma.consultation.count({ where: { status: 'RESCHEDULED' } }),
      prisma.user.count({ where: { role: 'USER' } }),
      prisma.doctor.count(),
    ]);

    // Generate chart data for last 6 months
    const chartData = [];
    for (let i = 5; i >= 0; i--) {
      const date = subMonths(today, i);
      const start = startOfMonth(date);
      const end = endOfMonth(date);

      const count = await prisma.consultation.count({
        where: { dateTime: { gte: start, lte: end } },
      });

      chartData.push({
        name: format(date, 'MMM'),
        consultations: count,
      });
    }

    return NextResponse.json({
      stats: {
        totalHospitals,
        totalConsultationsMonth,
        totalConsultationsToday,
        totalAccepted,
        totalDeclined,
        totalRescheduled,
        totalUsers,
        totalDoctors,
      },
      chartData,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}