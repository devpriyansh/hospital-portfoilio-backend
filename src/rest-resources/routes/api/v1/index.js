import express from 'express'
import doctorsRoutes from './doctors.routes.js'
import servicesRoutes from './services.routes.js'
import conditionsRoutes from './conditions.routes.js'
import slotsRoutes from './slots.routes.js'
import appointmentsRoutes from './appointments.routes.js'
import testimonialsRoutes from './testimonials.routes.js'
import configRoutes from './config.routes.js'

const v1Router = express.Router()

v1Router.use('/doctors', doctorsRoutes)
v1Router.use('/services', servicesRoutes)
v1Router.use('/conditions', conditionsRoutes)
v1Router.use('/slots', slotsRoutes)
v1Router.use('/appointments', appointmentsRoutes)
v1Router.use('/testimonials', testimonialsRoutes)
v1Router.use('/config', configRoutes)

export default v1Router
