import express from "express"
import {
  ListMarketPlaceHistorySchema,
  ListMarketPlaceHistory,
  ListEventMarketPlaceHistorySchema,
  ListEventMarketPlaceHistory,
  ListOwnerMarketPlaceHistorySchema,
  ListOwnerMarketPlaceHistory,
  ListMarketPlaceHistoryBuyAndSellSchema,
  ListMarketPlaceHistoryBuyAndSell,
  ListMarketPlaceHistoryItemTransferSchema,
  ListMarketPlaceHistoryItemTransfer,
  ListMarketPlaceHistoryBuySchema,
  ListMarketPlaceHistoryBuy,
  ListMarketPlaceHistorySellSchema,
  ListMarketPlaceHistorySell,
  ListMarketPlaceHistoryOfferSchema,
  ListMarketPlaceHistoryOffer
} from "../../controllers/marketplace/history"
import authorize from "../../middlewares/authorize"

const router = express.Router()
router.post("/list", ListMarketPlaceHistorySchema, ListMarketPlaceHistory)
router.post("/event", authorize(), ListEventMarketPlaceHistorySchema, ListEventMarketPlaceHistory)
router.post("/owner/list", authorize(), ListOwnerMarketPlaceHistorySchema, ListOwnerMarketPlaceHistory)
router.post("/buyandsell/list", authorize(), ListMarketPlaceHistoryBuyAndSellSchema, ListMarketPlaceHistoryBuyAndSell)
router.post("/item/list/:contractAddress/:tokenId", ListMarketPlaceHistoryItemTransferSchema, ListMarketPlaceHistoryItemTransfer)
router.post("/buy/list", authorize(), ListMarketPlaceHistoryBuySchema, ListMarketPlaceHistoryBuy)
router.post("/sell/list", authorize(), ListMarketPlaceHistorySellSchema, ListMarketPlaceHistorySell)
router.post("/offer/list", authorize(), ListMarketPlaceHistoryOfferSchema, ListMarketPlaceHistoryOffer)

export default router