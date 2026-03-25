import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, generateId } from '@/lib/auth';
import { generateGoogleMeetLink } from '@/lib/utils';

export async function GET(request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const type = searchParams.get('type') || '';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const hospitalId = searchParams.get('hospitalId');
    const doctorId = searchParams.get('doctorId');
    const userId = searchParams.get('userId');

    const where = { AND: [] };

    // ✅ Handle comma-separated status values e.g. "CONFIRMED,PENDING"
    if (status) {
      const statusList = status.split(',').map((s) => s.trim()).filter(Boolean);
      if (statusList.length === 1) {
        where.AND.push({ status: statusList[0] });
      } else if (statusList.length > 1) {
        where.AND.push({ status: { in: statusList } });
      }
    }

    if (type) where.AND.push({ type });
    if (hospitalId) where.AND.push({ hospitalId });
    if (doctorId) where.AND.push({ doctorId });
    if (userId) where.AND.push({ userId });

    if (startDate && endDate) {
      where.AND.push({
        dateTime: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
      });
    } else if (startDate) {
      where.AND.push({ dateTime: { gte: new Date(startDate) } });
    } else if (endDate) {
      where.AND.push({ dateTime: { lte: new Date(endDate) } });
    }

    // ✅ Search by patient name or consultationId
    if (search) {
      where.AND.push({
        OR: [
          { consultationId: { contains: search, mode: 'insensitive' } },
          { user: { name: { contains: search, mode: 'insensitive' } } },
        ],
      });
    }

    // Role-based filtering
    if (session.role === 'HOSPITAL_ADMIN') {
      where.AND.push({ hospitalId: session.id });
    } else if (session.role === 'DOCTOR') {
      where.AND.push({ doctorId: session.id });
    } else if (session.role === 'USER') {
      where.AND.push({ userId: session.id });
    }

    const [consultations, total] = await Promise.all([
      prisma.consultation.findMany({
        where,
        include: {
          user: {
            select: { id: true, name: true, phone: true, email: true },
          },
          familyMember: {
            select: { id: true, name: true, relation: true },
          },
          hospital: {
            select: { id: true, name: true, hospitalId: true },
          },
          doctor: {
            select: { id: true, name: true, doctorId: true, specializations: true },
          },
          payment: true,
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { dateTime: 'desc' },
      }),
      prisma.consultation.count({ where }),
    ]);

    return NextResponse.json({
      consultations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    console.error('Get consultations error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'USER') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const { hospitalId, doctorId, familyMemberId, type, dateTime, description } = data;

    // Check doctor availability
    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
      include: { hospital: true },
    });

    if (!doctor || doctor.status !== 'ACTIVE') {
      return NextResponse.json({ message: 'Doctor is not available' }, { status: 400 });
    }

    // Check for conflicting appointments
    const existingConsultation = await prisma.consultation.findFirst({
      where: {
        doctorId,
        dateTime: new Date(dateTime),
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
    });

    if (existingConsultation) {
      return NextResponse.json({ message: 'This time slot is already booked' }, { status: 400 });
    }

    const consultationId = generateId('CON');
    const meetLink = type === 'ONLINE' ? generateGoogleMeetLink() : null;

    const consultation = await prisma.consultation.create({
      data: {
        consultationId,
        userId: session.id,
        hospitalId,
        doctorId,
        familyMemberId: familyMemberId || null,
        type,
        dateTime: new Date(dateTime),
        description,
        meetLink,
      },
      include: {
        user: true,
        hospital: true,
        doctor: true,
        familyMember: true,
      },
    });

    return NextResponse.json({
      message: 'Consultation booked successfully',
      consultation,
    });

  } catch (error) {
    console.error('Create consultation error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
