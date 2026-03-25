import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, hashPassword } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const doctor = await prisma.doctor.findUnique({
  where: { id },
  select: {
    id: true,
    doctorId: true,
    name: true,
    email: true,
    phone: true,
    address: true,
    specializations: true,
    qualification: true,
    experience: true,
    consultationFee: true,
    bloodGroup: true,
    avatar: true,
    dutyTiming: true,
    unavailableDates: true,   // ✅ this must be present
    status: true,
    createdAt: true,
    updatedAt: true,
    hospital: {
      select: { id: true, name: true, city: true, state: true },
    },
    _count: {
      select: { consultations: true },
    },
    consultations: {
      orderBy: { dateTime: 'desc' },
      take: 20,
      select: {
        id: true,
        consultationId: true,
        dateTime: true,
        status: true,
        type: true,
        user: { select: { name: true } },
      },
    },
  },
});


    if (!doctor) {
      return NextResponse.json({ message: 'Doctor not found' }, { status: 404 });
    }

    return NextResponse.json({ doctor });

  } catch (error) {
    console.error('Get doctor error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'SUPER_ADMIN' && session.role !== 'HOSPITAL_ADMIN')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    // Strip non-updatable fields
    const {
      id: _id,
      doctorId,
      createdAt,
      updatedAt,
      _count,
      consultations,
      hospital,
      ...updateData
    } = body;

    if (updateData.password) {
      updateData.password = await hashPassword(updateData.password);
    } else {
      delete updateData.password;
    }

    if (updateData.experience) updateData.experience = parseInt(updateData.experience);
    if (updateData.consultationFee) updateData.consultationFee = parseFloat(updateData.consultationFee);

    const doctor = await prisma.doctor.update({
      where: { id },
      data: updateData,
    });

    const { password: _, ...doctorWithoutPassword } = doctor;
    return NextResponse.json({
      message: 'Doctor updated successfully',
      doctor: doctorWithoutPassword,
    });

  } catch (error) {
    console.error('Update doctor error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    await prisma.doctor.delete({ where: { id } });

    return NextResponse.json({ message: 'Doctor deleted successfully' });

  } catch (error) {
    console.error('Delete doctor error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
