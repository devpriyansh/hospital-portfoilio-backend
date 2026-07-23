import { Op } from 'sequelize'
import db from '../../db/models/index.js'
import { WEEKDAYS, generateSlotsFromBlocks } from '../../utils/schedule.utils.js'

const { Doctor, Service } = db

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
      }
    ],
    order: [['rating', 'DESC'], ['name', 'ASC']]
  })

  // Filter by having at least one schedule entry
  let result = doctors.map(d => d.toJSON())
  if (available === 'true') {
    result = result.filter(d => {
      const schedule = d.schedule || {}
      return Object.values(schedule).some(blocks => blocks && blocks.length > 0)
    })
  }

  // Compute nextAvailable label for each doctor
  const today = new Date()
  return result.map(plain => {
    plain.nextAvailable = computeNextAvailable(plain.schedule, today)
    plain.availableToday = isAvailableToday(plain.schedule, today)
    return plain
  })
}

/**
 * Determines the next available slot label (e.g. "Today, 2:00 PM")
 */
function computeNextAvailable (schedule, today) {
  if (!schedule) return null
  const todayDay = today.getDay()

  for (let offset = 0; offset < 7; offset++) {
    const checkDay = (todayDay + offset) % 7
    const dayName = WEEKDAYS[checkDay]
    const blocks = schedule[dayName] || []
    const slots = generateSlotsFromBlocks(blocks)
    
    if (slots && slots.length > 0) {
      if (offset === 0) return `Today, ${slots[0]}`
      if (offset === 1) return `Tomorrow, ${slots[0]}`
      const d = new Date(today)
      d.setDate(today.getDate() + offset)
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      return `${dayNames[d.getDay()]}, ${monthNames[d.getMonth()]} ${d.getDate()}`
    }
  }
  return null
}

function isAvailableToday (schedule, today) {
  if (!schedule) return false
  const dayName = WEEKDAYS[today.getDay()]
  const blocks = schedule[dayName] || []
  return blocks.length > 0
}
