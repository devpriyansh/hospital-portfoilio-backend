import db from '../../db/models/index.js'

const { Doctor, DoctorSchedule, Service } = db

/**
 * Fetches a single doctor by primary key with full schedule.
 * @param {number|string} id
 * @returns {Promise<Object|null>}
 */
export async function getDoctorById (id) {
  const doctor = await Doctor.findOne({
    where: { id, isActive: true },
    include: [
      {
        model: Service,
        as: 'service',
        attributes: ['id', 'name', 'slug', 'iconName', 'description']
      },
      {
        model: DoctorSchedule,
        as: 'schedules',
        attributes: ['dayOfWeek', 'slots']
      }
    ]
  })

  return doctor ? doctor.toJSON() : null
}
