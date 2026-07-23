import express from 'express'
import TestimonialsController from '../../../controllers/testimonials.controller.js'

const testimonialsRouter = express.Router()

testimonialsRouter.get('/', TestimonialsController.list)

export default testimonialsRouter
