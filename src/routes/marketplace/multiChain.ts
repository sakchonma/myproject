import express from "express"
import {
  ListMarketPlaceMultiChainSchema,
  ListMarketPlaceMultiChain
} from "../../controllers/marketplace/multiChain"

const router = express.Router()
router.post("/select/currency/list", ListMarketPlaceMultiChainSchema, ListMarketPlaceMultiChain)

export default router