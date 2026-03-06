import express from "express"
import {
  ListMarketPlaceSchema,
  ListMarketPlace,
  DetailMarketPlaceSell,
  CreateMarketPlaceBuySchema,
  CreateMarketPlaceBuy,
  CreateCounterMarketPlaceOfferSchema,
  CreateCounterMarketPlaceOffer,
  CreateMarketPlaceOfferSchema,
  CreateMarketPlaceOffer,
  AcceptMarketPlaceOfferSchema,
  AcceptMarketPlaceOffer,
  UpdateMarketPlaceOfferSchema,
  UpdateMarketPlaceOffer,
  ListRandomMarketPlaceSchema,
  ListRandomMarketPlace,
  DetailMarketPlaceOfferListSchema,
  DetailMarketPlaceOfferList
} from "../../controllers/marketplace/buyer"
import checkAuthorize from "../../middlewares/checkAuthorize"
import authorize from "../../middlewares/authorize"

const router = express.Router()
router.post("/list", ListMarketPlaceSchema, ListMarketPlace)
router.get("/sell/detail/:id/:isBundle", checkAuthorize, DetailMarketPlaceSell)
router.post("/buyer/buy", authorize(), CreateMarketPlaceBuySchema, CreateMarketPlaceBuy)
router.post("/buyer/offer/create", authorize(), CreateMarketPlaceOfferSchema, CreateMarketPlaceOffer)
router.post("/buyer/offer/counter", authorize(), CreateCounterMarketPlaceOfferSchema, CreateCounterMarketPlaceOffer)
router.post("/buyer/offer/accept", authorize(), AcceptMarketPlaceOfferSchema, AcceptMarketPlaceOffer)
router.put("/buyer/offer/update", authorize(), UpdateMarketPlaceOfferSchema, UpdateMarketPlaceOffer)
router.post("/random/list", ListRandomMarketPlaceSchema, ListRandomMarketPlace)
router.post("/detail/offer/list/:id/:isBundle", checkAuthorize, DetailMarketPlaceOfferListSchema, DetailMarketPlaceOfferList)

export default router