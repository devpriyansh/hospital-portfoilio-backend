import express from 'express'
import AppointmentsController from '../../../controllers/appointments.controller.js'
import { appointmentRateLimiter } from '../../../middlewares/rateLimiter.middleware.js'

const appointmentsRouter = express.Router()

appointmentsRouter.post('/', appointmentRateLimiter, AppointmentsController.create)
appointmentsRouter.get('/:bookingId', AppointmentsController.show)

export default appointmentsRouter
