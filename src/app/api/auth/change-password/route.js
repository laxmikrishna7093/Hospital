// src/app/api/auth/change-password/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, verifyPassword, hashPassword } from '@/lib/auth';

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { currentPassword, newPassword } = await request.json();

    // Get user based on role
    let user;
    switch (session.role) {
      case 'SUPER_ADMIN':
        user = await prisma.superAdmin.findUnique({ where: { id: session.id } });
        break;
      case 'HOSPITAL_ADMIN':
        user = await prisma.hospital.findUnique({ where: { id: session.id } });
        break;
      case 'DOCTOR':
        user = await prisma.doctor.findUnique({ where: { id: session.id } });
        break;
      default:
        user = await prisma.user.findUnique({ where: { id: session.id } });
    }

    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    // Verify current password
    const isValid = await verifyPassword(currentPassword, user.password);
    if (!isValid) {
      return NextResponse.json(
        { message: 'Current password is incorrect' },
        { status: 400 }
      );
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update password based on role
    switch (session.role) {
      case 'SUPER_ADMIN':
        await prisma.superAdmin.update({
          where: { id: session.id },
          data: { password: hashedPassword },
        });
        break;
      case 'HOSPITAL_ADMIN':
        await prisma.hospital.update({
          where: { id: session.id },
          data: { password: hashedPassword },
        });
        break;
      case 'DOCTOR':
        await prisma.doctor.update({
          where: { id: session.id },
          data: { password: hashedPassword },
        });
        break;
      default:
        await prisma.user.update({
          where: { id: session.id },
          data: { password: hashedPassword },
        });
    }

    return NextResponse.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}