import { StatusCodes } from 'http-status-codes'
import db from '../../db/models/index.js'

const { Service } = db

export default class ServicesController {
  /**
   * GET /api/v1/services
   */
  static async list (req, res, next) {
    try {
      const services = await Service.findAll({
        order: [['name', 'ASC']]
      })
      return res.status(StatusCodes.OK).json({
        success: true,
        count: services.length,
        data: services
      })
    } catch (error) {
      next(error)
    }
  }
}
