import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const doctorId = searchParams.get('doctorId');
  const date = searchParams.get('date'); // e.g. "2026-03-20"

  if (!doctorId || !date) {
    return NextResponse.json({ bookedSlots: [] });
  }

  const dayStart = new Date(`${date}T00:00:00.000Z`);
  const dayEnd = new Date(`${date}T23:59:59.999Z`);

  const consultations = await prisma.consultation.findMany({
    where: {
      doctorId,
      dateTime: { gte: dayStart, lte: dayEnd },
      status: { in: ['PENDING', 'CONFIRMED'] },
    },
    select: { dateTime: true },
  });

  const bookedSlots = consultations.map((c) =>
    new Date(c.dateTime).toISOString()
  );

  return NextResponse.json({ bookedSlots });
}
