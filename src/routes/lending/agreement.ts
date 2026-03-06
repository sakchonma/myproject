import express from "express"
import {
  CreateAgreementSchema,
  CreateAgreement,
  AcceptAgreementSchema,
  AcceptAgreement,
  CancelAgreementSchema,
  CancelAgreement,
  ListAgreementSchema,
  ListAgreement,
  DetailAgreemnetConsideration,
  ListCollateralSchema,
  ListCollateral,
  DetailCollateral,
  RejectAgreementSchema,
  RejectAgreement
} from "../../controllers/lending/agreement"
import authorize from "../../middlewares/authorize"

const router = express.Router()

router.post("/create", authorize(), CreateAgreementSchema, CreateAgreement)
router.put("/accept", authorize(), AcceptAgreementSchema, AcceptAgreement)
router.put("/reject", authorize(), RejectAgreementSchema, RejectAgreement)
router.put("/cancel", authorize(), CancelAgreementSchema, CancelAgreement)
router.post("/consideration/list", authorize(), ListAgreementSchema, ListAgreement)
router.get("/consideration/:agreement", authorize(), DetailAgreemnetConsideration)
router.post("/collateral/list", authorize(), ListCollateralSchema, ListCollateral)
router.post("/collateral/:collateral", authorize(), DetailCollateral)

export default router
