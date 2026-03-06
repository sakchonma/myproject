import express from 'express'
import collateralRoutes from './collateral'
import agreementRoutes from './agreement'

const router = express.Router()
router.use('/collateral', collateralRoutes)
router.use('/agreement', agreementRoutes)
export default router