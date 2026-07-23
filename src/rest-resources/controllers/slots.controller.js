import { StatusCodes } from 'http-status-codes'
import { getAvailableSlots } from '../../services/hospital/getAvailableSlots.service.js'

export default class SlotsController {
  /**
   * GET /api/v1/slots?doctorId=xxx&date=yyyy-mm-dd
   */
  static async list (req, res, next) {
    try {
      const { doctorId, date } = req.query

      if (!doctorId || !date) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Both doctorId and date (YYYY-MM-DD) are required query parameters.'
        })
      }

      // Validate date format
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/
      if (!dateRegex.test(date)) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'date must be in YYYY-MM-DD format.'
        })
      }

      const slots = await getAvailableSlots(doctorId, date)

      if (slots === null) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'Doctor not found or is no longer active.'
        })
      }

      return res.status(StatusCodes.OK).json({
        success: true,
        doctorId,
        date,
        data: slots
      })
    } catch (error) {
      next(error)
    }
  }
}
