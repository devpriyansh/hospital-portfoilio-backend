import express from 'express'
import ServicesController from '../../../controllers/services.controller.js'

const servicesRouter = express.Router()

servicesRouter.get('/', ServicesController.list)

export default servicesRouter
