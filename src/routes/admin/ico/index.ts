import express from 'express'
import icoTeamAndAdvisorTempRoutes from './icoTeamAndAdvisorTemp'
import icoTempRoutes from './icoTemp'

const router = express.Router()
router.use('/teamandadvisor', icoTeamAndAdvisorTempRoutes)
router.use('/temp', icoTempRoutes)

export default router