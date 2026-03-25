import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, hashPassword } from '@/lib/auth';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const hospitalId = searchParams.get('hospitalId') || '';
    const specialization = searchParams.get('specialization') || '';
    const status = searchParams.get('status') || '';
    const skip = (page - 1) * limit;

    const where = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { doctorId: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (hospitalId) where.hospitalId = hospitalId;
    if (specialization) where.specializations = { has: specialization };
    if (status) where.status = status;

    const [doctors, total] = await Promise.all([
      prisma.doctor.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          doctorId: true,
          name: true,
          email: true,
          phone: true,
          specializations: true,
          qualification: true,
          experience: true,
          consultationFee: true,
          avatar: true,
          status: true,
          createdAt: true,
          hospital: {
            select: { id: true, name: true, city: true },
          },
          _count: {
            select: { consultations: true },
          },
        },
      }),
      prisma.doctor.count({ where }),
    ]);

    const [totalActive, totalInactive] = await Promise.all([
      prisma.doctor.count({ where: { status: 'ACTIVE' } }),
      prisma.doctor.count({ where: { status: 'INACTIVE' } }),
    ]);

    return NextResponse.json({
      doctors,
      stats: {
        total: await prisma.doctor.count(),
        active: totalActive,
        inactive: totalInactive,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    console.error('Get doctors error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'SUPER_ADMIN' && session.role !== 'HOSPITAL_ADMIN')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();

    if (!data.name || !data.email || !data.password || !data.phone || !data.hospitalId) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    // Check duplicate email
    const existing = await prisma.doctor.findUnique({ where: { email: data.email } });
    if (existing) {
      return NextResponse.json({ message: 'Email already registered' }, { status: 400 });
    }

    // Generate doctorId
    const count = await prisma.doctor.count();
    const doctorId = `DOC_${String(count + 1).padStart(3, '0')}`;

    const hashedPassword = await hashPassword(data.password);

    const doctor = await prisma.doctor.create({
      data: {
        doctorId,
        name: data.name,
        email: data.email,
        password: hashedPassword,
        phone: data.phone,
        hospitalId: data.hospitalId,
        specializations: data.specializations || [],
        qualification: data.qualification || '',
        experience: parseInt(data.experience) || 0,
        consultationFee: parseFloat(data.consultationFee) || 0,
        address: data.address || null,
        bloodGroup: data.bloodGroup || null,
        avatar: data.avatar || null,
        dutyTiming: data.dutyTiming || null,
        status: 'ACTIVE',
      },
    });

    const { password: _, ...doctorWithoutPassword } = doctor;
    return NextResponse.json(
      { message: 'Doctor created successfully', doctor: doctorWithoutPassword },
      { status: 201 }
    );

  } catch (error) {
    console.error('Create doctor error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
