import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, hashPassword } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const hospital = await prisma.hospital.findUnique({
      where: { id },
      include: {
        doctors: {
          where: { status: 'ACTIVE' },
          select: {
            id: true,
            doctorId: true,
            name: true,
            specializations: true,
            experience: true,
            consultationFee: true,
            avatar: true,
            qualification: true,
          },
        },
        _count: {
          select: {
            consultations: true,
            doctors: true,
          },
        },
      },
    });

    if (!hospital) {
      return NextResponse.json({ message: 'Hospital not found' }, { status: 404 });
    }

    const { password: _, ...hospitalWithoutPassword } = hospital;
    return NextResponse.json({ hospital: hospitalWithoutPassword });

  } catch (error) {
    console.error('Get hospital error:', error);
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

    // ✅ Strip all non-updatable / relational fields
    const {
      id: _id,
      hospitalId,
      createdAt,
      updatedAt,
      _count,
      todayConsultations,
      accepted,
      declined,
      rescheduled,
      doctors,
      consultations,
      revenues,
      emergencyAlerts,
      settlements,
      ...updateData
    } = body;

    if (updateData.password) {
      updateData.password = await hashPassword(updateData.password);
    } else {
      delete updateData.password; // don't update password if empty
    }

    const hospital = await prisma.hospital.update({
      where: { id },
      data: { ...updateData, lastActiveAt: new Date() },
    });

    const { password: _, ...hospitalWithoutPassword } = hospital;
    return NextResponse.json({
      message: 'Hospital updated successfully',
      hospital: hospitalWithoutPassword,
    });

  } catch (error) {
    console.error('Update hospital error:', error);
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

    await prisma.hospital.delete({ where: { id } });

    return NextResponse.json({ message: 'Hospital deleted successfully' });

  } catch (error) {
    console.error('Delete hospital error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
