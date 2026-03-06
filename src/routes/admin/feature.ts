import express from "express"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
import {
  ListFeature,
  ListFeatureSchema,
  CreateFeatureSchema,
  CreateFeature,
  UpdateFeatureSchema,
  UpdateFeature
} from "../../controllers/admin/feature"

const router = express.Router()
router.post("/list", authorizeAdmin(), ListFeatureSchema, ListFeature)
router.post("/create", authorizeAdmin(), CreateFeatureSchema, CreateFeature)
router.put("/update", authorizeAdmin(), UpdateFeatureSchema, UpdateFeature)

export default router
