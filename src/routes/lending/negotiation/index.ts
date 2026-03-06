import express from 'express'
import negotiationRoutes from './negotiation'

const router = express.Router()
router.use('/', negotiationRoutes)
export default router