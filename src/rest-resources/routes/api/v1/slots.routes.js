import express from 'express'
import SlotsController from '../../../controllers/slots.controller.js'

const slotsRouter = express.Router()

slotsRouter.get('/', SlotsController.list)

export default slotsRouter
