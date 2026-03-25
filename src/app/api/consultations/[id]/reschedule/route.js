// src/app/api/consultations/[id]/reschedule/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { sendEmail, getAppointmentConfirmationEmail } from '@/lib/email';
import { formatDateTime } from '@/lib/utils';

export async function POST(request, { params }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const { newDateTime, changedBy } = await request.json();

    const consultation = await prisma.consultation.findUnique({
      where: { id },
      include: {
        user: true,
        hospital: true,
        doctor: true,
      },
    });

    if (!consultation) {
      return NextResponse.json(
        { message: 'Consultation not found' },
        { status: 404 }
      );
    }

    // Update consultation
    const updatedConsultation = await prisma.consultation.update({
      where: { id },
      data: {
        dateTime: new Date(newDateTime),
        status: 'RESCHEDULED',
        statusChangedBy: changedBy || session.role,
        statusChangedAt: new Date(),
        rescheduledFrom: consultation.dateTime,
      },
      include: {
        user: true,
        hospital: true,
        doctor: true,
      },
    });

    // Send notification email
    await sendEmail({
      to: updatedConsultation.user.email,
      subject: 'Appointment Rescheduled - MediCare',
      html: `
        <h2>Your appointment has been rescheduled</h2>
        <p>Dear ${updatedConsultation.user.name},</p>
        <p>Your appointment has been rescheduled to:</p>
        <p><strong>${formatDateTime(updatedConsultation.dateTime)}</strong></p>
        <p>Hospital: ${updatedConsultation.hospital.name}</p>
        <p>Doctor: Dr. ${updatedConsultation.doctor.name}</p>
      `,
    });

    return NextResponse.json({
      message: 'Consultation rescheduled successfully',
      consultation: updatedConsultation,
    });
  } catch (error) {
    console.error('Reschedule error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}