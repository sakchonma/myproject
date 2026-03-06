import express from "express"
import {
  ListOwnerMarketplaceCollectionSchema,
  ListOwnerMarketplaceCollection,
  DetailMarketplaceCollection,
  UpdateMarketplaceCollectionSchema,
  UpdateMarketplaceCollection,
  ListItemCollectionSchema,
  ListItemCollection,
  ListMarketplaceCollection
} from "../../controllers/marketplace/collection"
import authorize from "../../middlewares/authorize"

const router = express.Router()
router.post("/owner/list", authorize(), ListOwnerMarketplaceCollectionSchema, ListOwnerMarketplaceCollection)
router.get("/detail/:slugname", DetailMarketplaceCollection)
router.put("/update", authorize(), UpdateMarketplaceCollectionSchema, UpdateMarketplaceCollection)
router.post("/item/list", authorize(), ListItemCollectionSchema, ListItemCollection)
router.get("/list", ListMarketplaceCollection)

export default router