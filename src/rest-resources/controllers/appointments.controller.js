import { StatusCodes } from 'http-status-codes'
import { createAppointment } from '../../services/hospital/createAppointment.service.js'
import { getAppointmentByBookingId } from '../../services/hospital/getAppointmentByBookingId.service.js'

export default class AppointmentsController {
  /**
   * POST /api/v1/appointments
   * Body: { doctorId, date, time, patientName, phone, email, dob?, reason? }
   */
  static async create (req, res, next) {
    try {
      const { doctorId, date, time, patientName, phone, email, dob, reason } = req.body

      // ── Validation ────────────────────────────────────────────
      const errors = []
      if (!doctorId) errors.push('doctorId is required.')
      if (!date) errors.push('date (YYYY-MM-DD) is required.')
      if (!time) errors.push('time (e.g. 09:00 AM) is required.')
      if (!patientName || !patientName.trim()) errors.push('patientName is required.')
      if (!phone || !phone.trim()) errors.push('phone is required.')
      if (!email || !email.trim()) errors.push('email is required.')
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('email must be a valid address.')
      if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.push('date must be in YYYY-MM-DD format.')

      if (errors.length > 0) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: errors.join(' ')
        })
      }

      const appointment = await createAppointment({
        doctorId,
        date,
        time,
        patientName,
        phone,
        email,
        dob,
        reason
      })

      return res.status(StatusCodes.CREATED).json({
        success: true,
        message: 'Appointment confirmed successfully.',
        data: appointment
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * GET /api/v1/appointments/:bookingId
   */
  static async show (req, res, next) {
    try {
      const appointment = await getAppointmentByBookingId(req.params.bookingId)
      if (!appointment) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: `No appointment found with booking ID: ${req.params.bookingId}`
        })
      }
      return res.status(StatusCodes.OK).json({ success: true, data: appointment })
    } catch (error) {
      next(error)
    }
  }
}
