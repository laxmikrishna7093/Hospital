// src/app/api/hospital/dashboard/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { startOfDay, endOfDay, addDays } from 'date-fns';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'HOSPITAL_ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const hospitalId = session.id;
    const today = new Date();
    const dayStart = startOfDay(today);
    const dayEnd = endOfDay(today);

    const [
      totalConsultations,
      todayConsultations,
      completedConsultations,
      pendingConsultations,
      totalDoctors,
      onlineConsultations,
      upcomingConsultations,
    ] = await Promise.all([
      prisma.consultation.count({ where: { hospitalId } }),
      prisma.consultation.count({
        where: {
          hospitalId,
          dateTime: { gte: dayStart, lte: dayEnd },
        },
      }),
      prisma.consultation.count({
        where: { hospitalId, status: 'COMPLETED' },
      }),
      prisma.consultation.count({
        where: { hospitalId, status: 'PENDING' },
      }),
      prisma.doctor.count({ where: { hospitalId } }),
      prisma.consultation.count({
        where: { hospitalId, type: 'ONLINE' },
      }),
      prisma.consultation.findMany({
        where: {
          hospitalId,
          dateTime: { gte: today },
          status: { in: ['PENDING', 'CONFIRMED'] },
        },
        include: {
          user: { select: { name: true, phone: true } },
          doctor: { select: { name: true, specializations: true } },
        },
        orderBy: { dateTime: 'asc' },
        take: 5,
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalConsultations,
        todayConsultations,
        completedConsultations,
        pendingConsultations,
        totalDoctors,
        onlineConsultations,
      },
      upcomingConsultations,
    });
  } catch (error) {
    console.error('Hospital dashboard error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}