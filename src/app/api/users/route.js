// src/app/api/users/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const search = searchParams.get('search') || '';

    const where = {
      role: 'USER',
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [users, total, activeCount] = await Promise.all([
      prisma.user.findMany({
        where,
        include: {
          _count: {
            select: { consultations: true },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
      prisma.user.count({ where: { ...where, isActive: true } }),
    ]);

    // Get last consultation for each user
    const usersWithLastConsultation = await Promise.all(
      users.map(async (user) => {
        const lastConsultation = await prisma.consultation.findFirst({
          where: { userId: user.id },
          orderBy: { dateTime: 'desc' },
          select: { dateTime: true },
        });
        return {
          ...user,
          lastConsultation: lastConsultation?.dateTime || null,
        };
      })
    );

    return NextResponse.json({
      users: usersWithLastConsultation,
      stats: {
        total,
        active: activeCount,
        inactive: total - activeCount,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}