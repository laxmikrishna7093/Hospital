// src/app/api/hospitals/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { hashPassword, generateId, getSession } from '@/lib/auth';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const search = searchParams.get('search') || '';
    const state = searchParams.get('state');
    const district = searchParams.get('district');
    const city = searchParams.get('city');
    const type = searchParams.get('type');
    const status = searchParams.get('status');

    const where = {
      AND: [
        search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { hospitalId: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {},
        state ? { state } : {},
        district ? { district } : {},
        city ? { city } : {},
        type ? { type } : {},
        status ? { status } : {},
      ],
    };

    const [hospitals, total] = await Promise.all([
      prisma.hospital.findMany({
        where,
        include: {
          _count: {
            select: {
              doctors: true,
              consultations: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.hospital.count({ where }),
    ]);

    // Get consultation stats for each hospital
    const hospitalsWithStats = await Promise.all(
      hospitals.map(async (hospital) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const [todayConsultations, accepted, declined, rescheduled] =
          await Promise.all([
            prisma.consultation.count({
              where: {
                hospitalId: hospital.id,
                dateTime: { gte: today, lt: tomorrow },
              },
            }),
            prisma.consultation.count({
              where: {
                hospitalId: hospital.id,
                status: 'CONFIRMED',
              },
            }),
            prisma.consultation.count({
              where: {
                hospitalId: hospital.id,
                status: 'CANCELLED',
              },
            }),
            prisma.consultation.count({
              where: {
                hospitalId: hospital.id,
                status: 'RESCHEDULED',
              },
            }),
          ]);

        return {
          ...hospital,
          todayConsultations,
          accepted,
          declined,
          rescheduled,
        };
      })
    );

    return NextResponse.json({
      hospitals: hospitalsWithStats,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get hospitals error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const {
      name,
      email,
      password,
      phone,
      address,
      locationLink,
      latitude,
      longitude,
      state,
      district,
      city,
      pincode,
      type,
      website,
      timings,
    } = data;

    // Check if hospital already exists
    const existingHospital = await prisma.hospital.findFirst({
      where: { OR: [{ email }, { phone }] },
    });

    if (existingHospital) {
      return NextResponse.json(
        { message: 'Hospital with this email or phone already exists' },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);
    const hospitalId = generateId('HSP');

    const hospital = await prisma.hospital.create({
      data: {
        hospitalId,
        name,
        email,
        password: hashedPassword,
        phone,
        address,
        locationLink,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        state,
        district,
        city,
        pincode,
        type,
        website,
        timings,
      },
    });

    const { password: _, ...hospitalWithoutPassword } = hospital;

    return NextResponse.json({
      message: 'Hospital created successfully',
      hospital: hospitalWithoutPassword,
    });
  } catch (error) {
    console.error('Create hospital error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}