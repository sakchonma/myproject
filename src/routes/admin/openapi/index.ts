import express from 'express'
import documentRoutes from './document'

const router = express.Router()
router.use('/documents', documentRoutes)

export default router