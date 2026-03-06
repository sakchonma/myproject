import express from 'express'
import kycRoutes from './kyc'

const router = express.Router()
router.use('/kyc', kycRoutes)

export default router