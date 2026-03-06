import express from "express"
import {
  CreateItemSellerSchema,
  CreateItemSeller,
  ListSellerItemActiveSchema,
  ListSellerItemActive,
  DetailMarketPlaceSellSchema,
  DetailMarketPlaceSell,
  UpdateSellerItemSchema,
  UpdateSellerItem,
  CancelSellerItemSchema,
  CancelSellerItem,
  CreateMarketPlaceBuySchema,
  CreateMarketPlaceBuy,
  CreateCounterSellerSchema,
  CreateCounterSeller,
  AcceptMarketPlaceOfferSchema,
  AcceptMarketPlaceOffer,
  CreateCounterBuyerSchema,
  CreateCounterBuyer,
  AcceptBuyerOfferSchema,
  AcceptBuyerOffer,
  UpdateMarketPlaceOfferSchema,
  UpdateMarketPlaceOffer,
  ListMarketPlaceOfferReceivedSchema,
  ListMarketPlaceOfferReceived,
  CreateMarketPlaceOfferSchema,
  CreateMarketPlaceOffer,
  ListItemHistorySchema,
  ListItemHistory,
  ListMarketPlaceOfferSendSchema,
  ListMarketPlaceOfferSend,
  ListMarketPlaceOfferCompletedSchema,
  ListMarketPlaceOfferCompleted,
  ListOwnerCollectionSchema,
  ListOwnerCollection,
  ListMarketPlaceHistoryBuySchema,
  ListMarketPlaceHistoryBuy,
  DetailCollection,
  DetailMarketPlaceOffer,
  ListMarketPlaceHistorySellSchema,
  ListMarketPlaceHistorySell,
  ListMarketPlaceOfferHistorySchema,
  ListMarketPlaceOfferHistory,
  ListMarketPlaceItemInventorySchema,
  ListMarketPlaceItemInventory,
  ListMarketPlaceOfferDetailSchema,
  ListMarketPlaceOfferDetail,
  ListItemCollectionSchema,
  ListItemCollection,
  ListMarketPlaceSchema,
  ListMarketPlace
} from "../../controllers/openapi/marketplace"
import authorize from "../../middlewares/authorize"
import authOpenApi from "../../middlewares/authOpenApi"

const router = express.Router()

router.post("/seller/item/create", authOpenApi("Marketplace"), CreateItemSellerSchema, CreateItemSeller)
router.post("/seller/item/active/list", authOpenApi("Marketplace"), ListSellerItemActiveSchema, ListSellerItemActive)
router.post("/seller/item/detail", authOpenApi("Marketplace"), DetailMarketPlaceSellSchema, DetailMarketPlaceSell)
router.put("/seller/item/update", authOpenApi("Marketplace"), UpdateSellerItemSchema, UpdateSellerItem)
router.put("/seller/item/cancel", authOpenApi("Marketplace"), CancelSellerItemSchema, CancelSellerItem)
router.post("/buyer/buy", authOpenApi("Marketplace"), CreateMarketPlaceBuySchema, CreateMarketPlaceBuy)
router.post("/buyer/offer/create", authOpenApi("Marketplace"), CreateMarketPlaceOfferSchema, CreateMarketPlaceOffer)
router.post("/buyer/offer/counter", authOpenApi("Marketplace"), CreateCounterBuyerSchema, CreateCounterBuyer)
router.post("/buyer/offer/accept", authOpenApi("Marketplace"), AcceptBuyerOfferSchema, AcceptBuyerOffer)
router.post("/seller/counter/accept", authOpenApi("Marketplace"), AcceptMarketPlaceOfferSchema, AcceptMarketPlaceOffer)
router.post("/seller/counter/create", authOpenApi("Marketplace"), CreateCounterSellerSchema, CreateCounterSeller)
router.put("/buyer/offer/update", authOpenApi("Marketplace"), UpdateMarketPlaceOfferSchema, UpdateMarketPlaceOffer)
router.post("/seller/offer/received/list", authOpenApi("Marketplace"), ListMarketPlaceOfferReceivedSchema, ListMarketPlaceOfferReceived)
router.post("/seller/offer/send/list", authOpenApi("Marketplace"), ListMarketPlaceOfferSendSchema, ListMarketPlaceOfferSend)
router.post("/seller/offer/completed/list", authOpenApi("Marketplace"), ListMarketPlaceOfferCompletedSchema, ListMarketPlaceOfferCompleted)
router.post("/history/item/list", authOpenApi("Marketplace"), ListItemHistorySchema, ListItemHistory)
router.post("/history/buy/list", authOpenApi("Marketplace"), ListMarketPlaceHistoryBuySchema, ListMarketPlaceHistoryBuy)
router.post("/collection/owner/list", authOpenApi("Marketplace"), ListOwnerCollectionSchema, ListOwnerCollection)
router.get("/seller/offer/detail/:itemId/:buyerAddress", authOpenApi("Marketplace"), DetailMarketPlaceOffer)
router.post("/history/sell/list", authOpenApi("Marketplace"), ListMarketPlaceHistorySellSchema, ListMarketPlaceHistorySell)
router.post("/history/offer/list", authOpenApi("Marketplace"), ListMarketPlaceOfferHistorySchema, ListMarketPlaceOfferHistory)
router.post("/inventory/list", authOpenApi("Marketplace"), ListMarketPlaceItemInventorySchema, ListMarketPlaceItemInventory)
router.post("/detail/offer/list", authOpenApi("Marketplace"), ListMarketPlaceOfferDetailSchema, ListMarketPlaceOfferDetail)
router.post("/collection/item/list", authOpenApi("Marketplace"), ListItemCollectionSchema, ListItemCollection)

router.get("/collection/detail/:slugname", authOpenApi("Marketplace"), DetailCollection)
router.post("/list", authOpenApi("Marketplace"), ListMarketPlaceSchema, ListMarketPlace)

export default router