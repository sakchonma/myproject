import express from 'express'
import agreementRoutes from './agreement'
import paymentRoutes from './payment'

const router = express.Router()
router.use('/agreement', agreementRoutes)
router.use('/payment', paymentRoutes)
export default router