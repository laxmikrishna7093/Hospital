// src/app/api/emergency/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, generateId } from '@/lib/auth';

export async function GET(request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get('hospitalId');

    const where = {
      status: 'ALERTED',
      ...(hospitalId ? { hospitalId } : {}),
    };

    const alerts = await prisma.emergencyAlert.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, phone: true, email: true, address: true },
        },
        hospital: {
          select: { id: true, name: true, phone: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ alerts });
  } catch (error) {
    console.error('Get emergency alerts error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'USER') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { hospitalId, latitude, longitude, address } = await request.json();

    // Verify hospital accepts emergency services
    const hospital = await prisma.hospital.findUnique({
      where: { id: hospitalId },
    });

    if (!hospital || !hospital.emergencyService) {
      return NextResponse.json(
        { message: 'Hospital does not accept emergency services' },
        { status: 400 }
      );
    }

    const alert = await prisma.emergencyAlert.create({
      data: {
        userId: session.id,
        hospitalId,
        latitude,
        longitude,
        address,
        status: 'ALERTED',
      },
      include: {
        user: true,
        hospital: true,
      },
    });

    return NextResponse.json({
      message: 'Emergency alert sent successfully',
      alert,
    });
  } catch (error) {
    console.error('Create emergency alert error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'HOSPITAL_ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { alertId, status } = await request.json();

    const alert = await prisma.emergencyAlert.update({
      where: { id: alertId },
      data: {
        status,
        attendedAt: status === 'ATTENDED' ? new Date() : null,
      },
      include: {
        user: true,
        hospital: true,
      },
    });

    return NextResponse.json({
      message: 'Alert status updated successfully',
      alert,
    });
  } catch (error) {
    console.error('Update emergency alert error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}