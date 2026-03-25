// src/app/api/payment/verify/route.js
import { NextResponse } from 'next/server';
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import { sendEmail, getAppointmentConfirmationEmail } from '@/lib/email';
import { formatDateTime } from '@/lib/utils';

export async function POST(request) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      consultationId,
    } = await request.json();

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { message: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    // Update payment and consultation status
    const [payment, consultation] = await Promise.all([
      prisma.payment.update({
        where: { consultationId },
        data: {
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          status: 'COMPLETED',
        },
      }),
      prisma.consultation.update({
        where: { id: consultationId },
        data: { status: 'CONFIRMED' },
        include: {
          user: true,
          hospital: true,
          doctor: true,
        },
      }),
    ]);

    // Send confirmation emails
    const emailData = {
      patientName: consultation.user.name,
      hospitalName: consultation.hospital.name,
      doctorName: consultation.doctor.name,
      dateTime: formatDateTime(consultation.dateTime),
      type: consultation.type,
      consultationId: consultation.consultationId,
      meetLink: consultation.meetLink,
    };

    // Send to user
    await sendEmail({
      to: consultation.user.email,
      subject: 'Appointment Confirmation - MediCare',
      html: getAppointmentConfirmationEmail(emailData),
    });

    // Send to hospital
    await sendEmail({
      to: consultation.hospital.email,
      subject: `New Appointment - ${consultation.consultationId}`,
      html: getAppointmentConfirmationEmail({
        ...emailData,
        patientName: `Patient: ${consultation.user.name}`,
      }),
    });

    return NextResponse.json({
      message: 'Payment verified successfully',
      consultation,
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    return NextResponse.json(
      { message: 'Failed to verify payment' },
      { status: 500 }
    );
  }
}