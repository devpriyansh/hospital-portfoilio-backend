import express from 'express'
import ConditionsController from '../../../controllers/conditions.controller.js'

const conditionsRouter = express.Router()

conditionsRouter.get('/', ConditionsController.list)

export default conditionsRouter
