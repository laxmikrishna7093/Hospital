import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      select: { unavailableDates: true },
    });

    if (!doctor) {
      return NextResponse.json({ message: 'Doctor not found' }, { status: 404 });
    }

    return NextResponse.json({ unavailableDates: doctor.unavailableDates || [] });

  } catch (error) {
    console.error('Get unavailability error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'HOSPITAL_ADMIN' && session.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // ✅ Calendar sends { startDate, endDate }
    const { startDate, endDate } = await request.json();

    if (!startDate || !endDate) {
      return NextResponse.json(
        { message: 'startDate and endDate are required' },
        { status: 400 }
      );
    }

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      select: { unavailableDates: true },
    });

    if (!doctor) {
      return NextResponse.json({ message: 'Doctor not found' }, { status: 404 });
    }

    // unavailableDates is a Json field — store as array of { startDate, endDate } objects
    const existing = Array.isArray(doctor.unavailableDates)
      ? doctor.unavailableDates
      : [];

    // Avoid duplicate ranges
    const alreadyExists = existing.some(
      (r) => r.startDate === startDate && r.endDate === endDate
    );

    if (!alreadyExists) {
      existing.push({ startDate, endDate });
    }

    const updated = await prisma.doctor.update({
      where: { id },
      data: { unavailableDates: existing },
      select: { id: true, unavailableDates: true },
    });

    return NextResponse.json({
      message: 'Doctor marked as unavailable successfully',
      unavailableDates: updated.unavailableDates,
    });

  } catch (error) {
    console.error('Set unavailability error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'HOSPITAL_ADMIN' && session.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { startDate, endDate } = await request.json();

    if (!startDate || !endDate) {
      return NextResponse.json(
        { message: 'startDate and endDate are required' },
        { status: 400 }
      );
    }

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      select: { unavailableDates: true },
    });

    if (!doctor) {
      return NextResponse.json({ message: 'Doctor not found' }, { status: 404 });
    }

    const existing = Array.isArray(doctor.unavailableDates)
      ? doctor.unavailableDates
      : [];

    const filtered = existing.filter(
      (r) => !(r.startDate === startDate && r.endDate === endDate)
    );

    const updated = await prisma.doctor.update({
      where: { id },
      data: { unavailableDates: filtered },
      select: { id: true, unavailableDates: true },
    });

    return NextResponse.json({
      message: 'Unavailability removed successfully',
      unavailableDates: updated.unavailableDates,
    });

  } catch (error) {
    console.error('Remove unavailability error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
