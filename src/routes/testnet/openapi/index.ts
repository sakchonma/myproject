import express from 'express'
import lootBoxRoutes from './lootBox'

const router = express.Router()
router.use('/lootbox', lootBoxRoutes)

export default router