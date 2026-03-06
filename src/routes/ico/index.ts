import express from 'express'
import icoTeamAndAdvisorTempRoutes from './icoTeamAndAdvisorTemp'
import icoTeamAndAdvisorRoutes from './icoTeamAndAdvisor'
import icoTempRoutes from './icoTemp'
import icoRoutes from './ico'

const router = express.Router()
router.use('/teamandadvisortemp', icoTeamAndAdvisorTempRoutes)
router.use('/teamandadvisor', icoTeamAndAdvisorRoutes)
router.use('/ico', icoRoutes)
router.use('/temp', icoTempRoutes)

export default router