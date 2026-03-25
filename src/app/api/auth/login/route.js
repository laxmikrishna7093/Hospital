import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { verifyPassword, generateToken } from '@/lib/auth';

const roleRedirectMap = {
  'SUPER_ADMIN': '/super-admin/dashboard',
  'HOSPITAL_ADMIN': '/hospital/dashboard',
  'DOCTOR': '/doctor/dashboard',
  'USER': '/user/home',
};

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    let user = null;
    let role = null;
    let type = null;

    // ✅ Try each table in order until user is found
    const superAdmin = await prisma.superAdmin.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, email: true, password: true, name: true, phone: true, avatar: true },
    });
    if (superAdmin) { user = superAdmin; role = 'SUPER_ADMIN'; type = 'admin'; }

    if (!user) {
      const hospital = await prisma.hospital.findUnique({
        where: { email: normalizedEmail },
        select: { id: true, hospitalId: true, email: true, password: true, name: true, phone: true, status: true, logo: true, type: true },
      });
      if (hospital) {
        if (hospital.status === 'INACTIVE') {
          return NextResponse.json({ message: 'Your hospital account is inactive. Please contact support.' }, { status: 403 });
        }
        user = hospital; role = 'HOSPITAL_ADMIN'; type = 'hospital';
      }
    }

    if (!user) {
      const doctor = await prisma.doctor.findUnique({
        where: { email: normalizedEmail },
        select: {
          id: true, doctorId: true, email: true, password: true, name: true,
          phone: true, status: true, avatar: true, hospitalId: true, specializations: true,
          hospital: { select: { id: true, name: true, hospitalId: true, status: true } },
        },
      });
      if (doctor) {
        if (doctor.status === 'INACTIVE') {
          return NextResponse.json({ message: 'Your doctor account is inactive. Please contact your hospital.' }, { status: 403 });
        }
        if (doctor.hospital?.status === 'INACTIVE') {
          return NextResponse.json({ message: 'Your hospital is currently inactive.' }, { status: 403 });
        }
        user = doctor; role = 'DOCTOR'; type = 'doctor';
      }
    }

    if (!user) {
      const patient = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true, email: true, password: true, name: true, phone: true, avatar: true, isActive: true, role: true },
      });
      if (patient) {
        if (!patient.isActive) {
          return NextResponse.json({ message: 'Your account is inactive. Please contact support.' }, { status: 403 });
        }
        user = patient; role = 'USER'; type = 'user';
      }
    }

    // No user found in any table
    if (!user) {
      return NextResponse.json({ message: 'Invalid email or password' }, { status: 401 });
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password);
    if (!isValidPassword) {
      return NextResponse.json({ message: 'Invalid email or password' }, { status: 401 });
    }

    // Build token payload
    const tokenPayload = { id: user.id, email: user.email, name: user.name, role };
    if (type === 'hospital') tokenPayload.hospitalId = user.hospitalId;
    if (type === 'doctor') { tokenPayload.doctorId = user.doctorId; tokenPayload.hospitalId = user.hospitalId; }

    const token = generateToken(tokenPayload);

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    // Update last login timestamps
    if (type === 'user') {
      await prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } });
    }
    if (type === 'hospital') {
      await prisma.hospital.update({ where: { id: user.id }, data: { lastActiveAt: new Date() } });
    }

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json({
      message: 'Login successful',
      user: userWithoutPassword,
      role,
      redirectUrl: roleRedirectMap[role],
    });

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { message: 'An error occurred during login. Please try again.' },
      { status: 500 }
    );
  }
}
