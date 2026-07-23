import express from 'express'
import DoctorsController from '../../../controllers/doctors.controller.js'

const doctorsRouter = express.Router()

doctorsRouter.get('/', DoctorsController.list)
doctorsRouter.get('/:id', DoctorsController.show)

export default doctorsRouter
