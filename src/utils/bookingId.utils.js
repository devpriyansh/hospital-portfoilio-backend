import db from '../db/models/index.js'

const { Appointment } = db

/**
 * Generates a unique booking ID in the format NCT-YYYY-XXXX
 * Checks the database to guarantee uniqueness.
 * @returns {Promise<string>}
 */
export async function generateBookingId () {
  const year = new Date().getFullYear()
  let bookingId
  let isUnique = false

  while (!isUnique) {
    const random = Math.floor(1000 + Math.random() * 8999)
    bookingId = `NCT-${year}-${random}`

    const existing = await Appointment.findOne({
      where: { bookingId }
    })

    if (!existing) {
      isUnique = true
    }
  }

  return bookingId
}
