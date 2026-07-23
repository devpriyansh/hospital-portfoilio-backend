import { v4 as uuid } from 'uuid'
import models from '../../db/models/index.js'
import Logger from '../../libs/logger.js'

/**
 * Lightweight context middleware for the hospital backend.
 * Attaches: traceId, dbModels, logger to req.context.
 * No automatic transactions or Redis/socket dependencies.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export default function contextMiddleware (req, res, next) {
  const context = {}
  context.req = req
  context.reqTimeStamp = Date.now()
  context.traceId = uuid()
  context.dbModels = models
  context.logger = Logger

  req.context = context
  next()
}
