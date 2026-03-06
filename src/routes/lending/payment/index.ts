import express from 'express'
import interestRoutes from './interest'
import fullRepaymentRoutes from './fullRepayment'
import forecloseRoutes from './foreclose'

const router = express.Router()
router.use('/interest', interestRoutes)
router.use('/fullrepayment', fullRepaymentRoutes)
router.use('/foreclose', forecloseRoutes)
export default router