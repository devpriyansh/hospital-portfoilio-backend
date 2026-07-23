import convict from 'convict'
import dotenv from 'dotenv'
import fs from 'fs'

if (fs.existsSync('.env')) {
  const envConfig = dotenv.parse(fs.readFileSync('.env'))
  for (const key in envConfig) {
    process.env[key] = envConfig[key]
  }
}

const config = convict({
  app: {
    name: {
      doc: 'Name of the service',
      format: String,
      default: 'novacare-hospital-backend'
    }
  },

  env: {
    doc: 'The application environment.',
    format: ['production', 'development', 'staging', 'test'],
    default: 'development',
    env: 'NODE_ENV'
  },

  port: {
    doc: 'The port to bind.',
    format: 'port',
    default: 3000,
    env: 'PORT'
  },

  db: {
    name: {
      doc: 'Database Name',
      format: String,
      default: 'neondb',
      env: 'DB_NAME'
    },
    username: {
      doc: 'Database user',
      format: String,
      default: 'postgres',
      env: 'DB_USERNAME'
    },
    password: {
      doc: 'Database password',
      format: '*',
      default: 'postgres',
      env: 'DB_PASSWORD'
    },
    host: {
      doc: 'DB host',
      format: String,
      default: '127.0.0.1',
      env: 'DB_HOST'
    },
    port: {
      doc: 'DB PORT',
      format: 'port',
      default: '5432',
      env: 'DB_PORT'
    }
  },

  cors: {
    origin: {
      doc: 'Allowed CORS origin for the frontend',
      format: String,
      default: 'http://localhost:5173',
      env: 'CORS_ORIGIN'
    }
  },

  rateLimit: {
    windowMs: {
      doc: 'Rate limit window in milliseconds',
      format: Number,
      default: 60000,
      env: 'RATE_LIMIT_WINDOW_MS'
    },
    maxRequests: {
      doc: 'Max requests per window per IP',
      format: Number,
      default: 5,
      env: 'RATE_LIMIT_MAX'
    }
  },

  log_level: {
    doc: 'Level of logs to show',
    format: String,
    default: 'debug',
    env: 'LOG_LEVEL'
  }
})

config.validate({ allowed: 'warn' })

export default config
