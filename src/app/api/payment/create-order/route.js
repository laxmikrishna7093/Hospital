// src/app/api/payment/create-order/route.js
import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { getSession, generateId } from '@/lib/auth';
import prisma from '@/lib/prisma';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { consultationId, amount } = await request.json();

    const options = {
      amount: amount * 100, // Convert to paise
      currency: 'INR',
      receipt: generateId('RCP'),
      notes: {
        consultationId,
        userId: session.id,
      },
    };

    const order = await razorpay.orders.create(options);

    // Create payment record
    await prisma.payment.create({
      data: {
        paymentId: generateId('PAY'),
        consultationId,
        userId: session.id,
        amount,
        razorpayOrderId: order.id,
        status: 'PENDING',
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json(
      { message: 'Failed to create order' },
      { status: 500 }
    );
  }
}