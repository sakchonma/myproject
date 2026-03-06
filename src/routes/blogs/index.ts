import express from 'express'
import blogDonateRoutes from './blogDonate'
import blogCommentRoutes from './blogComment'
import blogRoutes from './blog'
import blogFollowRoutes from './blogFollow'
import blogTempRoutes from './blogTemp'
import blogTransferRoutes from './blogTransfer'

const router = express.Router()
router.use('/', blogRoutes)
router.use('/blogtemp', blogTempRoutes)
router.use('/donate', blogDonateRoutes)
router.use('/comment', blogCommentRoutes)
router.use('/follow', blogFollowRoutes)
router.use('/blogtransfer', blogTransferRoutes)
export default router