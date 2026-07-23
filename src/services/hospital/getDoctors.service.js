import { Op } from 'sequelize'
import db from '../../db/models/index.js'

const { Doctor, DoctorSchedule, Service, Appointment } = db

/**
 * Returns a list of active doctors.
 * Supports filtering by specialty, text search (name), and availability.
 *
 * @param {Object} filters
 * @param {string} [filters.specialty]
 * @param {string} [filters.search]
 * @param {string} [filters.available] - 'true' to filter only doctors with schedules
 * @returns {Promise<Doctor[]>}
 */
export async function getDoctors ({ specialty, search, available } = {}) {
  const where = { isActive: true }

  if (specialty) {
    where.specialty = { [Op.iLike]: `%${specialty}%` }
  }

  if (search) {
    where.name = { [Op.iLike]: `%${search}%` }
  }

  const doctors = await Doctor.findAll({
    where,
    include: [
      {
        model: Service,
        as: 'service',
        attributes: ['id', 'name', 'slug', 'iconName']
      },
      {
        model: DoctorSchedule,
        as: 'schedules',
        attributes: ['dayOfWeek', 'slots']
      }
    ],
    order: [['rating', 'DESC'], ['name', 'ASC']]
  })

  // Filter by having at least one schedule entry
  let result = doctors
  if (available === 'true') {
    result = doctors.filter(d => d.schedules && d.schedules.length > 0)
  }

  // Compute nextAvailable label for each doctor
  const today = new Date()
  return result.map(doctor => {
    const plain = doctor.toJSON()
    plain.nextAvailable = computeNextAvailable(plain.schedules, today)
    plain.availableToday = isAvailableToday(plain.schedules, today)
    return plain
  })
}

/**
 * Determines the next available slot label (e.g. "Today, 2:00 PM")
 */
function computeNextAvailable (schedules, today) {
  if (!schedules || schedules.length === 0) return null
  const todayDay = today.getDay()

  for (let offset = 0; offset < 7; offset++) {
    const checkDay = (todayDay + offset) % 7
    const sched = schedules.find(s => s.dayOfWeek === checkDay)
    if (sched && sched.slots && sched.slots.length > 0) {
      if (offset === 0) return `Today, ${sched.slots[0]}`
      if (offset === 1) return `Tomorrow, ${sched.slots[0]}`
      const d = new Date(today)
      d.setDate(today.getDate() + offset)
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      return `${dayNames[d.getDay()]}, ${monthNames[d.getMonth()]} ${d.getDate()}`
    }
  }
  return null
}

function isAvailableToday (schedules, today) {
  if (!schedules) return false
  const todayDay = today.getDay()
  return schedules.some(s => s.dayOfWeek === todayDay && s.slots && s.slots.length > 0)
}
