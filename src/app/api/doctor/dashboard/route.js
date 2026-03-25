// src/app/api/doctor/dashboard/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { startOfMonth, endOfMonth, startOfDay, endOfDay } from 'date-fns';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'DOCTOR') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const doctorId = session.id;
    const today = new Date();
    const monthStart = startOfMonth(today);
    const monthEnd = endOfMonth(today);
    const dayStart = startOfDay(today);
    const dayEnd = endOfDay(today);

    const [
      totalConsultations,
      monthConsultations,
      todayConsultations,
      upcomingOnlineConsultations,
    ] = await Promise.all([
      prisma.consultation.count({ where: { doctorId } }),
      prisma.consultation.count({
        where: {
          doctorId,
          dateTime: { gte: monthStart, lte: monthEnd },
        },
      }),
      prisma.consultation.count({
        where: {
          doctorId,
          dateTime: { gte: dayStart, lte: dayEnd },
        },
      }),
      prisma.consultation.findMany({
        where: {
          doctorId,
          type: 'ONLINE',
          dateTime: { gte: today },
          status: { in: ['PENDING', 'CONFIRMED'] },
        },
        include: {
          user: { select: { name: true, phone: true } },
        },
        orderBy: { dateTime: 'asc' },
        take: 5,
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalConsultations,
        monthConsultations,
        todayConsultations,
      },
      upcomingOnlineConsultations,
    });
  } catch (error) {
    console.error('Doctor dashboard error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}