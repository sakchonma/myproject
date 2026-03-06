import express from "express"
import {
  ListMarketplacePurchaseOrderSchema,
  ListMarketplacePurchaseOrder,
  CreateMarketplacePurchaseSchema,
  CreateMarketplacePurchase,
  ListPopularMarketplacePurchaseItemSchema,
  ListPopularMarketplacePurchaseItem,
  ListMarketplacePurchaseRecentlySchema,
  ListMarketplacePurchaseRecently,
  ListMyOrderMarketplacePurchaseItemSchema,
  ListMyOrderMarketplacePurchaseItem,
  ListMarketplacePurchaseCompleteSchema,
  ListMarketplacePurchaseComplete,
  DetailCompleteMarketplacePurchaseSchema,
  DetailCompleteMarketplacePurchase,
  DetailOwnerMarketplacePurchaseItemSchema,
  DetailOwnerMarketplacePurchaseItem
} from "../../controllers/marketplace/purchase"
import checkAuthorize from "../../middlewares/checkAuthorize"
import authorize from "../../middlewares/authorize"

const router = express.Router()
router.post("/newest/list", checkAuthorize, ListMarketplacePurchaseOrderSchema, ListMarketplacePurchaseOrder)
router.post("/create", authorize(), CreateMarketplacePurchaseSchema, CreateMarketplacePurchase)
router.post("/popular/list", checkAuthorize, ListPopularMarketplacePurchaseItemSchema, ListPopularMarketplacePurchaseItem)
router.post("/purchased/recently/list", checkAuthorize, ListMarketplacePurchaseRecentlySchema, ListMarketplacePurchaseRecently)
router.post("/myorder/list", authorize(), ListMyOrderMarketplacePurchaseItemSchema, ListMyOrderMarketplacePurchaseItem)
router.post("/complete/list", checkAuthorize, ListMarketplacePurchaseCompleteSchema, ListMarketplacePurchaseComplete)
router.post("/complete/detail", checkAuthorize, DetailCompleteMarketplacePurchaseSchema, DetailCompleteMarketplacePurchase)
router.post("/owner/detail", checkAuthorize, DetailOwnerMarketplacePurchaseItemSchema, DetailOwnerMarketplacePurchaseItem)

export default router