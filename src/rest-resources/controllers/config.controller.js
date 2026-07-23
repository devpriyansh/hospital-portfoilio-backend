import { StatusCodes } from 'http-status-codes'
import db from '../../db/models/index.js'

const { SiteConfig } = db

export default class ConfigController {
  /**
   * GET /api/v1/config
   * Returns all site configuration values as a flat merged object.
   */
  static async get (req, res, next) {
    try {
      const configs = await SiteConfig.findAll()

      // Merge all key/value pairs into a single response object
      const data = configs.reduce((acc, row) => {
        acc[row.key] = row.value
        return acc
      }, {})

      return res.status(StatusCodes.OK).json({
        success: true,
        data
      })
    } catch (error) {
      next(error)
    }
  }
}
