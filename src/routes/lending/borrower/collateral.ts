import express from "express"
import {
  CreateCollateralSchema,
  CreateCollateral,
  UpdateCollateralSchema,
  UpdateCollateral,
  DeleteCollateral,
  UpdatePublishCollateralSchema,
  UpdatePublishCollateral,
  ListCollateralSchema,
  ListCollateral,
  DetailCollateral,
  ListActiveCollateralSchema,
  ListActiveCollateral
} from "../../../controllers/lending/borrower/collateral"
import authorize from "../../../middlewares/authorize"

const router = express.Router()

router.post("/create", authorize(), CreateCollateralSchema, CreateCollateral)
router.put("/update", authorize(), UpdateCollateralSchema, UpdateCollateral)
router.delete("/delete/:collateral", authorize(), DeleteCollateral)
router.put("/active", authorize(), UpdatePublishCollateralSchema, UpdatePublishCollateral)
router.post("/list", authorize(), ListCollateralSchema, ListCollateral)
router.post("/active/list", authorize(), ListActiveCollateralSchema, ListActiveCollateral)
router.get("/:collateral", authorize(), DetailCollateral)

export default router
