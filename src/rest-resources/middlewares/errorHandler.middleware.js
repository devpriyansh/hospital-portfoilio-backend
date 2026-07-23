import { StatusCodes } from 'http-status-codes'
import Logger from '../../libs/logger.js'

/**
 * Global Express error handler middleware.
 * Produces a consistent `{ success, message, traceId }` JSON response.
 *
 * @param {*} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
// eslint-disable-next-line no-unused-vars
export default function errorHandlerMiddleware (err, req, res, next) {
  const traceId = req?.context?.traceId || null

  // Normalise to a single error object
  const error = Array.isArray(err) ? err[0] : err

  // Determine if it's an operational (expected) error
  const isOperational = error?.isOperational || false
  const statusCode = error?.statusCode || StatusCodes.INTERNAL_SERVER_ERROR
  const message = error?.customMessage || error?.description || error?.message || 'An unexpected error occurred'

  Logger.error('RequestError', {
    message,
    context: {
      traceId,
      path: req.path,
      method: req.method,
      query: req.query,
      params: req.params,
      body: req.body
    },
    exception: isOperational ? undefined : error
  })

  if (isOperational) {
    return res.status(statusCode).json({
      success: false,
      message,
      traceId
    })
  }

  // For unexpected errors, don't leak internals
  return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    success: false,
    message: 'Internal server error. Please try again later.',
    traceId
  })
}
