import db from '../../db/models/index.js'

const { Appointment, Doctor } = db

/**
 * Retrieves an appointment by its human-readable booking ID.
 * @param {string} bookingId - e.g. "NCT-2026-4382"
 * @returns {Promise<Object|null>}
 */
export async function getAppointmentByBookingId (bookingId) {
  const appointment = await Appointment.findOne({
    where: { bookingId },
    include: [
      {
        model: Doctor,
        as: 'doctor',
        attributes: ['id', 'name', 'specialty', 'photoUrl', 'education']
      }
    ]
  })

  return appointment ? appointment.toJSON() : null
}
