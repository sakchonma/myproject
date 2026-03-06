import express from "express"
import {
  UpdateCreationFeesSchema,
  UpdateCreationFees,
  UpdateItemFees,
  UpdateItemFeesSchema,
  UpdatePriceFeesPercentageSchema,
  UpdatePriceFeesPercentage,
  WithdrawFee,
  GetGachaponFees,
  CreatePriceFeesPercentageSchema,
  CreatePriceFeesPercentage,
  ListGachaponFeesSchema,
  ListGachaponFees,
  UpdateActivePriceFeesPercentageSchema,
  UpdateActivePriceFeesPercentage
} from "../../controllers/admin/gacha"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
const router = express.Router()

router.put("/fees/update", authorizeAdmin(), UpdateCreationFeesSchema, UpdateCreationFees)
router.put("/item/fee/update", authorizeAdmin(), UpdateItemFeesSchema, UpdateItemFees)
router.post("/priceFeesPercentage/create", authorizeAdmin(), CreatePriceFeesPercentageSchema, CreatePriceFeesPercentage)
router.put("/priceFeesPercentage/update", authorizeAdmin(), UpdatePriceFeesPercentageSchema, UpdatePriceFeesPercentage)
router.put("/priceFeesPercentage/active", authorizeAdmin(), UpdateActivePriceFeesPercentageSchema, UpdateActivePriceFeesPercentage)
router.put("/fees/withdraw", authorizeAdmin(), WithdrawFee)
router.get("/gachaponFees", authorizeAdmin(), GetGachaponFees)
router.post("/fees/list", authorizeAdmin(), ListGachaponFeesSchema, ListGachaponFees)
export default router
