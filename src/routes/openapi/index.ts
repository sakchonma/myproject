import express from 'express'
import analysisRoutes from './analysis'
import tournamentRoutes from './tournament'
import registerRoutes from './register'
import lootBoxRoutes from './lootBox'
import documentRoutes from './document'
import marketplaceRoutes from './marketplace'

const router = express.Router()
router.use('/analysis', analysisRoutes)
router.use('/tournament', tournamentRoutes)
router.use('/', registerRoutes)
router.use('/lootbox', lootBoxRoutes)
router.use('/documents', documentRoutes)
router.use('/marketplace', marketplaceRoutes)

export default router