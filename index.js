import config from './src/configs/app.config.js'
import gracefulShutDown from './src/libs/gracefulShutDown.js'
import Logger from './src/libs/logger.js'
import app from './src/rest-resources/index.js'
import { sequelize } from './src/db/models/index.js'
import { createServer } from 'http'

const httpServer = createServer(app)

const PORT = config.get('port')

async function startServer () {
  try {
    await sequelize.authenticate()
    Logger.info('Database', { message: 'PostgreSQL (Neon) connected successfully' })
  } catch (error) {
    Logger.error('Database', { message: 'Failed to connect to database', exception: error })
    process.exit(1)
  }

  httpServer.listen(PORT, () => {
    Logger.info('Server Started', {
      message: `NovaCare API listening on port ${PORT} [${config.get('env')}]`
    })
  })
}

startServer()

process.on('SIGTERM', gracefulShutDown)
process.on('SIGINT', gracefulShutDown)
process.on('SIGUSR2', gracefulShutDown)
process.on('unhandledRejection', (reason, promise) => {
  Logger.error('UnhandledRejection', { message: String(reason) })
})
process.on('uncaughtException', (error) => {
  Logger.error('UncaughtException', { message: error.message, exception: error })
  process.exit(1)
})
