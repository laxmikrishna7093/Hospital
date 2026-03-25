import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(request, { params }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    if (session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const { settlementId } = await params; // ✅ await params

    const settlement = await prisma.settlement.findUnique({
      where: { id: settlementId },
    });

    if (!settlement) {
      return NextResponse.json({ message: 'Settlement not found' }, { status: 404 });
    }

    if (settlement.status === 'SETTLED') {
      return NextResponse.json({ message: 'Already settled' }, { status: 400 });
    }

    const updated = await prisma.settlement.update({
      where: { id: settlementId },
      data: {
        status: 'SETTLED',
        settledAt: new Date(),
        transactionId: `TXN_${Date.now()}`,
      },
    });

    return NextResponse.json({
      message: 'Settlement completed successfully',
      settlement: updated,
    });

  } catch (error) {
    console.error('Settle error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
