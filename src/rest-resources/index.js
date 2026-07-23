import bodyParser from 'body-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import config from '../configs/app.config.js'
import routes from './routes/index.js'
import errorHandlerMiddleware from './middlewares/errorHandler.middleware.js'

const app = express()

// Trust proxy (needed for rate limiting behind a reverse proxy)
app.set('trust proxy', 1)

// Security headers
app.use(helmet())

// CORS — allow the configured frontend origin
const corsOptions = {
  credentials: true,
  origin: config.get('cors.origin'),
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}
app.use(cors(corsOptions))

// Body parsing
app.use(bodyParser.json({ limit: '10kb' }))
app.use(bodyParser.urlencoded({ extended: false }))

// HTTP request logging
app.use(morgan('tiny'))

// Routes
app.use(routes)

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found`
  })
})

// Global error handler
app.use(errorHandlerMiddleware)

export default app
