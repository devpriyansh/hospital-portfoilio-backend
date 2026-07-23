import express from 'express'
import contextMiddleware from '../middlewares/context.middleware.js'
import apiRouter from './api/index.js'
import { sequelize } from '../../db/models/index.js'
import Logger from '../../libs/logger.js'

const router = express.Router()

// Mount all /api/* routes through the context middleware
router.use('/api', contextMiddleware, apiRouter)

// Health check endpoint
router.get('/health-check', async (_, res) => {
  try {
    await sequelize.authenticate()
    res.json({
      status: 'UP',
      uptime: process.uptime(),
      timestamp: Date.now(),
      services: { database: 'UP' }
    })
  } catch (error) {
    Logger.error('HealthCheck', { message: 'Database health check failed', exception: error })
    res.status(503).json({
      status: 'DOWN',
      uptime: process.uptime(),
      timestamp: Date.now(),
      services: { database: 'DOWN' }
    })
  }
})

export default router
