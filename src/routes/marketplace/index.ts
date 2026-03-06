import express from 'express'
import sellerRoutes from './seller'
import historyRoutes from './history'
import buyerRoutes from './buyer'
import profileRoutes from './profile'
import purchaseRoutes from './purchase'
import multiChainRoutes from './multiChain'
import collectionRoutes from './collection'

const router = express.Router()
router.use('/', buyerRoutes)
router.use('/seller', sellerRoutes)
router.use('/history', historyRoutes)
router.use('/profile', profileRoutes)
router.use('/purchase', purchaseRoutes)
router.use('/multichain', multiChainRoutes)
router.use('/collection', collectionRoutes)
export default router