import express from 'express'
import borrowerRoutes from './borrower'
import lenderRoutes from './lender'
import agreementRoutes from './agreement'
import negotiationRoutes from './negotiation/negotiation'
import paymentRoutes from './payment'
import conditionRoutes from './condition'
import collateralRoutes from './collateral'
import historyRoutes from './history'

const router = express.Router()
router.use('/borrower', borrowerRoutes)
router.use('/lender', lenderRoutes)
router.use('/agreement', agreementRoutes)
router.use('/negotiation', negotiationRoutes)
router.use('/payment', paymentRoutes)
router.use('/condition', conditionRoutes)
router.use('/collateral', collateralRoutes)
router.use('/history', historyRoutes)
export default router