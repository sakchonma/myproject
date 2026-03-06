import express from 'express'
import conditionRoutes from './condition'
import agreementRoutes from './agreement'

const router = express.Router()
router.use('/condition', conditionRoutes)
router.use('/agreement', agreementRoutes)
export default router