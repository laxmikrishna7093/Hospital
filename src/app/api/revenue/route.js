import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const year = parseInt(searchParams.get('year')) || new Date().getFullYear();
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const skip = (page - 1) * limit;
    const statusFilter = searchParams.get('status') || '';
    const search = searchParams.get('search') || '';

    const isSuperAdmin = session.role === 'SUPER_ADMIN';
    const isHospitalAdmin = session.role === 'HOSPITAL_ADMIN';

    const hospitalId = isHospitalAdmin
      ? session.id
      : searchParams.get('hospitalId') || null;

    if (!isSuperAdmin && !hospitalId) {
      return NextResponse.json({ message: 'Hospital ID required' }, { status: 400 });
    }

    const yearFilter = {
      weekStart: {
        gte: new Date(`${year}-01-01`),
        lte: new Date(`${year}-12-31`),
      },
    };

    const revenueWhere = hospitalId
      ? { hospitalId, ...yearFilter }
      : { ...yearFilter };

    // Settlement where — with optional status + hospital name search
    const settlementWhere = {
      ...(hospitalId && { hospitalId }),
      ...(statusFilter && { status: statusFilter }),
      ...(search && {
        hospital: {
          name: { contains: search, mode: 'insensitive' },
        },
      }),
    };

    const paymentWhere = {
      ...(hospitalId && { consultation: { hospitalId } }),
      status: 'COMPLETED',
    };

    // Current week bounds
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const [
      revenues,
      settlements,
      totalSettlements,
      payments,
      weekRevenues,
      lastSettled,
    ] = await Promise.all([
      prisma.revenue.findMany({
        where: revenueWhere,
        orderBy: { weekStart: 'asc' },
        include: isSuperAdmin
          ? { hospital: { select: { id: true, name: true } } }
          : undefined,
      }),
      prisma.settlement.findMany({
        where: settlementWhere,
        orderBy: { weekStart: 'desc' },
        skip,
        take: limit,
        include: {
          hospital: {
            select: { id: true, name: true, hospitalId: true },
          },
        },
      }),
      prisma.settlement.count({ where: settlementWhere }),
      prisma.payment.findMany({
        where: paymentWhere,
        include: {
          consultation: {
            select: {
              consultationId: true,
              dateTime: true,
              type: true,
              hospitalId: true,
              doctor: { select: { name: true } },
              user: { select: { name: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      // week revenue
      prisma.revenue.findMany({
        where: {
          ...(hospitalId && { hospitalId }),
          weekStart: { gte: weekStart, lte: weekEnd },
        },
      }),
      // last settled date
      prisma.settlement.findFirst({
        where: {
          ...(hospitalId && { hospitalId }),
          status: 'SETTLED',
        },
        orderBy: { settledAt: 'desc' },
        select: { settledAt: true },
      }),
    ]);

    const totalRevenue = revenues.reduce((sum, r) => sum + r.amount, 0);
    const totalSettledAmount = settlements
      .filter((s) => s.status === 'SETTLED')
      .reduce((sum, s) => sum + s.amount, 0);
    const pendingSettlement = settlements
      .filter((s) => s.status === 'PENDING')
      .reduce((sum, s) => sum + s.amount, 0);
    const weekRevenue = weekRevenues.reduce((sum, r) => sum + r.amount, 0);

    const monthlyData = Array.from({ length: 12 }, (_, i) => ({
      month: new Date(year, i).toLocaleString('default', { month: 'short' }),
      revenue: 0,
    }));
    revenues.forEach((r) => {
      const month = new Date(r.weekStart).getMonth();
      monthlyData[month].revenue += r.amount;
    });

    // Per-hospital breakdown for super admin
    let hospitalBreakdown = null;
    if (isSuperAdmin) {
      const breakdownMap = {};
      revenues.forEach((r) => {
        const hid = r.hospitalId;
        if (!breakdownMap[hid]) {
          breakdownMap[hid] = {
            hospitalId: hid,
            hospitalName: r.hospital?.name || hid,
            totalRevenue: 0,
          };
        }
        breakdownMap[hid].totalRevenue += r.amount;
      });
      hospitalBreakdown = Object.values(breakdownMap);
    }

    return NextResponse.json({
      revenues,
      settlements,
      payments,
      monthlyData,
      ...(hospitalBreakdown && { hospitalBreakdown }),
      pagination: {
        page,
        limit,
        total: totalSettlements,
        totalPages: Math.ceil(totalSettlements / limit),
      },
      stats: {
        totalRevenue,
        totalSettled: totalSettledAmount,
        pendingSettlement,
        weekRevenue,           // ✅ matches page stats.weekRevenue
        currentWeekRevenue: weekRevenue,
        totalPayments: payments.length,
        lastSettledDate: lastSettled?.settledAt || null, // ✅ matches page stats.lastSettledDate
      },
    });

  } catch (error) {
    console.error('Get revenue error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
