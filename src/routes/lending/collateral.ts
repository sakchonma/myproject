import express from "express"
import {
  DetailCollateral,
  ListNegotiationSchema,
  ListNegotiation,
  ListCollateralSchema,
  ListCollateral
} from "../../controllers/lending/collateral"
import authorize from "../../middlewares/authorize"

const router = express.Router()

router.get("/:collateral", DetailCollateral)
router.post("/negotiation/list", authorize(), ListNegotiationSchema, ListNegotiation)
router.post("/list", ListCollateralSchema, ListCollateral)

export default router
