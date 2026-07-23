import { sequelize } from '../db/models/index.js'
import Logger from './logger.js'

export default async function gracefulShutDown (signal) {
  Logger.info('GracefulShutdown', { message: `Received ${signal} — shutting down gracefully...` })
  try {
    await sequelize.close()
    Logger.info('GracefulShutdown', { message: 'Database connection closed.' })
  } catch (err) {
    Logger.error('GracefulShutdown', { message: 'Failed to close DB connection', exception: err })
  }
  process.exit(0)
}
