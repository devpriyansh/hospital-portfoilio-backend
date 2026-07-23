import db from '../../db/models/index.js'
import { WEEKDAYS, generateSlotsFromBlocks } from '../../utils/schedule.utils.js'

const { Doctor, Appointment } = db

/**
 * Returns available time slots for a doctor on a specific date.
 * Checks the doctor's weekly schedule blocks for that day, 
 * generates 30-min slots, then subtracts slots already booked.
 *
 * @param {number|string} doctorId
 * @param {string} date - YYYY-MM-DD
 * @returns {Promise<string[]>} - array of available time slots
 */
export async function getAvailableSlots (doctorId, date) {
  // Verify doctor exists
  const doctor = await Doctor.findOne({ where: { id: doctorId, isActive: true } })
  if (!doctor) return null // caller should return 404

  // Get the day of week string for the requested date (sunday, monday...)
  const dateObj = new Date(`${date}T00:00:00`)
  const dayOfWeekStr = WEEKDAYS[dateObj.getDay()]

  // Get the doctor's schedule for that day from JSON schedule
  const schedule = doctor.schedule || {}
  const blocks = schedule[dayOfWeekStr] || []

  const dailySlots = generateSlotsFromBlocks(blocks)

  if (dailySlots.length === 0) {
    return [] // Doctor not available on this day
  }

  // Get slots already booked for this doctor on this date
  const bookedAppointments = await Appointment.findAll({
    where: {
      doctorId,
      appointmentDate: date,
      status: ['confirmed', 'completed']
    },
    attributes: ['appointmentTime']
  })

  const bookedSlots = new Set(bookedAppointments.map(a => a.appointmentTime))

  // Return scheduled slots minus booked ones, preserving order
  return dailySlots.filter(slot => !bookedSlots.has(slot))
}
