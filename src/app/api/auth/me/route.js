// src/app/api/auth/me/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    let user;

    switch (session.role) {
      case 'SUPER_ADMIN':
        user = await prisma.superAdmin.findUnique({
          where: { id: session.id },
        });
        break;
      case 'HOSPITAL_ADMIN':
        user = await prisma.hospital.findUnique({
          where: { id: session.id },
        });
        break;
      case 'DOCTOR':
        user = await prisma.doctor.findUnique({
          where: { id: session.id },
          include: { hospital: true },
        });
        break;
      default:
        user = await prisma.user.findUnique({
          where: { id: session.id },
          include: { familyMembers: true },
        });
    }

    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json({
      user: userWithoutPassword,
      role: session.role,
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}