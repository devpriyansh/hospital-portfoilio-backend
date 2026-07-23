import { StatusCodes } from 'http-status-codes'
import db from '../../db/models/index.js'

const { Testimonial } = db

export default class TestimonialsController {
  /**
   * GET /api/v1/testimonials
   */
  static async list (req, res, next) {
    try {
      const testimonials = await Testimonial.findAll({
        order: [['createdAt', 'DESC']]
      })
      return res.status(StatusCodes.OK).json({
        success: true,
        count: testimonials.length,
        data: testimonials
      })
    } catch (error) {
      next(error)
    }
  }
}
