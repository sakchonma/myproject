import express from 'express'
import seoMataTagRoutes from './seoMetaTag'

const router = express.Router()

router.use('/metatag', seoMataTagRoutes)

export default router