import express from 'express'
import pageRoutes from './page'
import seoMataTagRoutes from './seoMetaTag'

const router = express.Router()

router.use('/page', pageRoutes)
router.use('/metatag', seoMataTagRoutes)

export default router