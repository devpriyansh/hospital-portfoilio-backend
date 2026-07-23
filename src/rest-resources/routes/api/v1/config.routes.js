import express from 'express'
import ConfigController from '../../../controllers/config.controller.js'

const configRouter = express.Router()

configRouter.get('/', ConfigController.get)

export default configRouter
