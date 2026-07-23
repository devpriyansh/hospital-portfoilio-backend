import { Op } from 'sequelize'
import db, { sequelize } from '../../db/models/index.js'
import { generateBookingId } from '../../utils/bookingId.utils.js'
import { sanitizeString } from '../../utils/sanitize.utils.js'
import { sendBookingConfirmationEmail } from '../email/email.service.js'
import { WEEKDAYS, generateSlotsFromBlocks } from '../../utils/schedule.utils.js'

const { Appointment, Doctor } = db

/**
 * Creates a new appointment.
 * Validates slot availability, prevents race conditions via unique DB index,
 * generates a booking ID, and persists the record.
 *
 * @param {Object} data
 * @param {string} data.doctorId
 * @param {string} data.date - YYYY-MM-DD
 * @param {string} data.time - e.g. "09:00 AM"
 * @param {string} data.patientName
 * @param {string} data.phone
 * @param {string} data.email
 * @param {string} [data.dob]
 * @param {string} [data.reason]
 * @returns {Promise<Object>} created appointment with doctor details
 */
export async function createAppointment (data) {
  const {
    doctorId,
    date,
    time,
    patientName,
    phone,
    email,
    dob,
    reason
  } = data

  const transaction = await sequelize.transaction()

  let appointment
  let doctor

  try {
    // ── 1. Verify doctor exists and is active ──────────────────────
    doctor = await Doctor.findOne({ 
      where: { id: doctorId, isActive: true },
      transaction 
    })
    
    if (!doctor) {
      const err = new Error('Doctor not found or is no longer active.')
      err.statusCode = 404
      err.isOperational = true
      throw err
    }

    // ── 2. Verify the slot is in the doctor's schedule for that day ─
    const dateObj = new Date(`${date}T00:00:00`)
    const dayOfWeekStr = WEEKDAYS[dateObj.getDay()]

    const scheduleObj = doctor.schedule || {}
    const blocks = scheduleObj[dayOfWeekStr] || []
    const dailySlots = generateSlotsFromBlocks(blocks)

    const slotIsScheduled = dailySlots.includes(time)
    if (!slotIsScheduled) {
      const err = new Error('The selected time slot is not available for this doctor.')
      err.statusCode = 400
      err.isOperational = true
      throw err
    }

    // ── 3. Check the slot is not already taken ─────────────────────
    const existingBooking = await Appointment.findOne({
      where: {
        doctorId,
        appointmentDate: date,
        appointmentTime: time,
        status: { [Op.in]: ['confirmed', 'completed'] }
      },
      transaction
    })

    if (existingBooking) {
      const err = new Error('This slot has just been taken. Please choose another time.')
      err.statusCode = 409
      err.isOperational = true
      throw err
    }

    // ── 4. Generate unique booking ID ─────────────────────────────
    const bookingId = await generateBookingId()

    // ── 5. Persist ────────────────────────────────────────────────
    appointment = await Appointment.create({
      bookingId,
      patientName: sanitizeString(patientName),
      phone: sanitizeString(phone),
      email: sanitizeString(email),
      dob: dob || null,
      reason: reason ? sanitizeString(reason) : null,
      doctorId,
      appointmentDate: date,
      appointmentTime: time,
      status: 'confirmed'
    }, { transaction })

    await transaction.commit()
  } catch (createError) {
    await transaction.rollback()
    
    // Catch unique constraint violation (race condition protection)
    if (createError.name === 'SequelizeUniqueConstraintError') {
      const err = new Error('Slot already taken. Please choose another time.')
      err.statusCode = 409
      err.isOperational = true
      throw err
    }
    throw createError
  }

  // ── 6. Send Confirmation Email ─────────────────────────────────
  try {
    sendBookingConfirmationEmail({
      bookingId: appointment.bookingId,
      patientName,
      email,
      doctorName: doctor.name,
      date,
      time,
    }).catch(err => {
      console.error(`Failed to send email to ${email} for booking ${appointment.bookingId}:`, err);
    });
  } catch (emailError) {
    console.error('Error triggering email:', emailError);
  }

  // ── 7. Return enriched response ────────────────────────────────
  return {
    ...appointment.toJSON(),
    doctor: {
      id: doctor.id,
      name: doctor.name,
      specialty: doctor.specialty,
      photoUrl: doctor.photoUrl,
      education: doctor.education
    }
  }
}
