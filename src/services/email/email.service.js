import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Sends a booking confirmation email to the patient.
 */
export const sendBookingConfirmationEmail = async ({
  bookingId,
  patientName,
  email,
  doctorName,
  date,
  time,
}) => {
  const htmlContent = `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
      <div style="background-color: #0d9488; padding: 24px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800;">NovaCare Medical Center</h1>
        <p style="color: #ccfbf1; margin: 8px 0 0 0; font-size: 14px;">Appointment Confirmed</p>
      </div>
      
      <div style="padding: 32px 24px; background-color: #ffffff;">
        <h2 style="color: #1e293b; margin-top: 0; font-size: 20px;">Hello ${patientName},</h2>
        <p style="color: #475569; line-height: 1.6; font-size: 15px;">
          Your appointment has been successfully scheduled. We look forward to seeing you. Please find the details of your appointment below:
        </p>
        
        <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 8px; padding: 20px; margin: 24px 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 14px; width: 100px;">Booking ID</td>
              <td style="padding: 8px 0; color: #0f172a; font-weight: 600; font-size: 15px;">${bookingId}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Doctor</td>
              <td style="padding: 8px 0; color: #0f172a; font-weight: 600; font-size: 15px;">${doctorName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Date</td>
              <td style="padding: 8px 0; color: #0f172a; font-weight: 600; font-size: 15px;">${new Date(date).toDateString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Time</td>
              <td style="padding: 8px 0; color: #0f172a; font-weight: 600; font-size: 15px;">${time}</td>
            </tr>
          </table>
        </div>
        
        <p style="color: #475569; line-height: 1.6; font-size: 14px; margin-bottom: 0;">
          If you need to reschedule or cancel, please contact us at least 24 hours in advance at <strong style="color: #0d9488;">+1 (555) 234-5678</strong>.
        </p>
      </div>
      
      <div style="background-color: #f1f5f9; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0;">
        <p style="color: #64748b; margin: 0; font-size: 12px;">
          &copy; ${new Date().getFullYear()} NovaCare Medical Center. All rights reserved.
        </p>
      </div>
    </div>
  `;

  const info = await transporter.sendMail({
    from: '"NovaCare Medical Center" <' + process.env.SMTP_USER + '>',
    to: email,
    subject: `Your Appointment is Confirmed (ID: ${bookingId})`,
    html: htmlContent,
  });

  return info;
};
