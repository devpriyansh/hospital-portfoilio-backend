import rateLimit from 'express-rate-limit'
import config from '../../configs/app.config.js'

/**
 * Rate limiter for appointment creation.
 * Default: 5 requests per 60 seconds per IP.
 */
export const appointmentRateLimiter = rateLimit({
  windowMs: config.get('rateLimit.windowMs'),
  max: config.get('rateLimit.maxRequests'),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many appointment requests from this IP. Please wait a minute before trying again.'
  },
  handler: (req, res, next, options) => {
    res.status(options.statusCode).json(options.message)
  }
})
