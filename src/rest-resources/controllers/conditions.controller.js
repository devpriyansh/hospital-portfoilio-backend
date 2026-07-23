import { StatusCodes } from 'http-status-codes'
import db from '../../db/models/index.js'

const { Condition, Service } = db

export default class ConditionsController {
  /**
   * GET /api/v1/conditions
   * Optional query: ?serviceId=xxx
   */
  static async list (req, res, next) {
    try {
      const where = {}
      if (req.query.serviceId) {
        where.serviceId = req.query.serviceId
      }

      const conditions = await Condition.findAll({
        where,
        include: [
          {
            model: Service,
            as: 'service',
            attributes: ['id', 'name', 'slug']
          }
        ],
        order: [['name', 'ASC']]
      })

      return res.status(StatusCodes.OK).json({
        success: true,
        count: conditions.length,
        data: conditions
      })
    } catch (error) {
      next(error)
    }
  }
}
