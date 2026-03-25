// src/lib/email.js
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendEmail({ to, subject, html }) {
  try {
    await transporter.sendMail({
      from: `"Hospital Management" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('Email error:', error);
    return { success: false, error };
  }
}

export function getAppointmentConfirmationEmail(data) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 10px 10px; }
        .details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .footer { text-align: center; margin-top: 20px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Appointment Confirmed!</h1>
        </div>
        <div class="content">
          <p>Dear ${data.patientName},</p>
          <p>Your appointment has been successfully booked.</p>
          <div class="details">
            <p><strong>Hospital:</strong> ${data.hospitalName}</p>
            <p><strong>Doctor:</strong> Dr. ${data.doctorName}</p>
            <p><strong>Date & Time:</strong> ${data.dateTime}</p>
            <p><strong>Consultation Type:</strong> ${data.type}</p>
            <p><strong>Consultation ID:</strong> ${data.consultationId}</p>
            ${data.meetLink ? `<p><strong>Meet Link:</strong> <a href="${data.meetLink}">${data.meetLink}</a></p>` : ''}
          </div>
          <p>Please arrive 15 minutes before your scheduled appointment time.</p>
        </div>
        <div class="footer">
          <p>Thank you for choosing our service!</p>
        </div>
      </div>
    </body>
    </html>
  `;
}