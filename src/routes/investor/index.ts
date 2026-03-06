import express from 'express'
import ownerRoutes from './owner'
import investorProviderRoutes from './investorProvider'
import investorInfoRoutes from './investorInfo'
import investorEventRoutes from "./investorEvent"
import investorProjectRoutes from "./investorProject"
import investorTeamRoutes from "./team"

const router = express.Router()

router.use('/provider', investorProviderRoutes)
router.use('/owner', ownerRoutes)
router.use('/investorinfo', investorInfoRoutes)
router.use('/event', investorEventRoutes)
router.use('/project', investorProjectRoutes)
router.use('/team', investorTeamRoutes)

export default router