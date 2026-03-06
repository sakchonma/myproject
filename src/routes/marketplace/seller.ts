import express from "express"
import {
  CreateMarketPlaceItemSchema,
  CreateMarketPlaceItem,
  CreateMarketPlaceBundleSchema,
  CreateMarketPlaceBundle,
  UpdateMarketPlaceItemSchema,
  UpdateMarketPlaceItem,
  UpdateMarketPlaceBundleSchema,
  UpdateMarketPlaceBundle,
  ListMarketPlaceItemSchema,
  ListMarketPlaceItem,
  DeleteMarketPlaceBundle,
  DeleteMarketPlaceItemSchema,
  DeleteMarketPlaceItem,
  ListMarketPlaceBundleSchema,
  ListMarketPlaceBundle,
  ListMarketPlaceSellActiveSchema,
  ListMarketPlaceSellActive,
  ListMarketPlaceSellInActiveSchema,
  ListMarketPlaceSellInActive,
  DetailSellMarketPlace,
  ListMarketPlaceItemForBundleSchema,
  ListMarketPlaceItemForBundle,
} from "../../controllers/marketplace/seller/waiting"
import {
  UpdateMarketPlaceSellSchema,
  UpdateMarketPlaceSell,
  ListSellMarketPlaceSchema,
  ListSellMarketPlace,
  CancelMarketPlaceSellSchema,
  CancelMarketPlaceSell,
  CreateMarketPlaceSellSchema,
  CreateMarketPlaceSell,
  DetailMarketPlaceSellAgain,
  ListMarketPlaceSellExpireSchema,
  ListMarketPlaceSellExpire,
  ListMarketPlaceSellErrorSchema,
  ListMarketPlaceSellError,
  DetailMarketPlaceSellError
} from "../../controllers/marketplace/seller/sell"
import {
  ListMarketPlaceOfferReceivedSchema,
  ListMarketPlaceOfferReceived,
  ListMarketPlaceOfferSendSchema,
  ListMarketPlaceOfferSend,
  ListMarketPlaceOfferCompletedSchema,
  ListMarketPlaceOfferCompleted,
  DetailMarketPlaceOffer,
  CreateCounterMarketPlaceOfferSchema,
  CreateCounterMarketPlaceOffer,
  AcceptMarketPlaceOfferSchema,
  AcceptMarketPlaceOffer
} from "../../controllers/marketplace/seller/offer"
import authorize from "../../middlewares/authorize"
import checkAuthorize from "../../middlewares/checkAuthorize"

const router = express.Router()
router.post("/waiting/item/create", authorize(), CreateMarketPlaceItemSchema, CreateMarketPlaceItem)
router.post("/waiting/bundle/create", authorize(), CreateMarketPlaceBundleSchema, CreateMarketPlaceBundle)
router.put("/waiting/item/update", authorize(), UpdateMarketPlaceItemSchema, UpdateMarketPlaceItem)
router.put("/waiting/bundle/update", authorize(), UpdateMarketPlaceBundleSchema, UpdateMarketPlaceBundle)
router.post("/waiting/item/list", authorize(), ListMarketPlaceItemSchema, ListMarketPlaceItem)
router.post("/waiting/bundle/list", authorize(), ListMarketPlaceBundleSchema, ListMarketPlaceBundle)
router.get("/waiting/detail/:id/:isBundle", checkAuthorize, DetailSellMarketPlace)
router.delete("/waiting/bundle/delete/:id", authorize(), DeleteMarketPlaceBundle)
router.delete("/waiting/item/delete", authorize(), DeleteMarketPlaceItemSchema, DeleteMarketPlaceItem)
router.post("/waiting/active/list", authorize(), ListMarketPlaceSellActiveSchema, ListMarketPlaceSellActive)
router.post("/waiting/inactive/list", authorize(), ListMarketPlaceSellInActiveSchema, ListMarketPlaceSellInActive)
router.post("/waiting/item/forbundle/list", authorize(), ListMarketPlaceItemForBundleSchema, ListMarketPlaceItemForBundle)

router.put("/sell/update", authorize(), UpdateMarketPlaceSellSchema, UpdateMarketPlaceSell)
router.post("/sell/list", checkAuthorize, ListSellMarketPlaceSchema, ListSellMarketPlace)
router.post("/sell/cancel", authorize(), CancelMarketPlaceSellSchema, CancelMarketPlaceSell)
router.post("/sell", authorize(), CreateMarketPlaceSellSchema, CreateMarketPlaceSell)
router.get("/sell/detail/again/:id/:isBundle", authorize(), DetailMarketPlaceSellAgain)
router.post("/sell/active/expire/list", authorize(), ListMarketPlaceSellExpireSchema, ListMarketPlaceSellExpire)
router.post("/sell/active/error/list", authorize(), ListMarketPlaceSellErrorSchema, ListMarketPlaceSellError)
router.get("/sell/error/detail/:id/:isBundle", authorize(), DetailMarketPlaceSellError)

router.post("/offer/received/list", authorize(), ListMarketPlaceOfferReceivedSchema, ListMarketPlaceOfferReceived)
router.post("/offer/send/list", authorize(), ListMarketPlaceOfferSendSchema, ListMarketPlaceOfferSend)
router.post("/offer/completed/list", authorize(), ListMarketPlaceOfferCompletedSchema, ListMarketPlaceOfferCompleted)
router.get("/offer/detail/:idOffer/:isBundle/:idBuyer", checkAuthorize, DetailMarketPlaceOffer)
router.post("/counter/create", authorize(), CreateCounterMarketPlaceOfferSchema, CreateCounterMarketPlaceOffer)
router.post("/counter/accept", authorize(), AcceptMarketPlaceOfferSchema, AcceptMarketPlaceOffer)

export default router