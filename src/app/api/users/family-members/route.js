// src/app/api/users/family-members/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const { name, relation, phone, dateOfBirth, gender, bloodGroup } = data;

    const familyMember = await prisma.familyMember.create({
      data: {
        userId: session.id,
        name,
        relation,
        phone,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        gender,
        bloodGroup,
      },
    });

    return NextResponse.json({
      message: 'Family member added',
      familyMember,
    });
  } catch (error) {
    console.error('Add family member error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}