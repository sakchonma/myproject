import express from "express"
import {
  DetailMarketPlaceProfile,
  UpdateMarketPlaceProfileSchema,
  UpdateMarketPlaceProfile
} from "../../controllers/marketplace/profile"
import authorize from "../../middlewares/authorize"

const router = express.Router()
router.get("/detail", authorize(), DetailMarketPlaceProfile)
router.post("/update", authorize(), UpdateMarketPlaceProfileSchema, UpdateMarketPlaceProfile)

export default router