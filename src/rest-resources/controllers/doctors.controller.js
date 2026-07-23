import { StatusCodes } from 'http-status-codes'
import { getDoctors } from '../../services/hospital/getDoctors.service.js'
import { getDoctorById } from '../../services/hospital/getDoctorById.service.js'

export default class DoctorsController {
  /**
   * GET /api/v1/doctors
   * Query params: specialty, search, available
   */
  static async list (req, res, next) {
    try {
      const { specialty, search, available } = req.query
      const doctors = await getDoctors({ specialty, search, available })
      return res.status(StatusCodes.OK).json({
        success: true,
        count: doctors.length,
        data: doctors
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * GET /api/v1/doctors/:id
   */
  static async show (req, res, next) {
    try {
      const doctor = await getDoctorById(req.params.id)
      if (!doctor) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: `No active doctor found with id ${req.params.id}`
        })
      }
      return res.status(StatusCodes.OK).json({ success: true, data: doctor })
    } catch (error) {
      next(error)
    }
  }
}
