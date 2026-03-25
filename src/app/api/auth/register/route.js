// src/app/api/auth/register/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { hashPassword, generateId } from '@/lib/auth';

export async function POST(request) {
  try {
    const data = await request.json();
    const { name, email, phone, password, dateOfBirth, gender, bloodGroup, address } =
      data;

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: 'User with this email or phone already exists' },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        gender,
        bloodGroup,
        address,
        role: 'USER',
      },
    });

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json({
      message: 'Registration successful',
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}