import express from 'express'
import blogTempRoutes from "./blogTemp"
import blogCommentRoutes from "./blogComment"
import blogRoutes from "./blog"

const router = express.Router()
router.use('/', blogRoutes)
router.use('/temp', blogTempRoutes)
router.use('/comment', blogCommentRoutes)

export default router