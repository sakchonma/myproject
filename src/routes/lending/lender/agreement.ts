import express from "express"
import {
  DetailAgreement,
  ListAgreementSchema,
  ListAgreement
} from "../../../controllers/lending/lender/agreement"
import authorize from "../../../middlewares/authorize"

const router = express.Router()

router.get("/inprogress/:agreement", authorize(), DetailAgreement)
router.post("/inprogress/list", authorize(), ListAgreementSchema, ListAgreement)

export default router
