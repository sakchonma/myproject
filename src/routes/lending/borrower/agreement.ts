import express from "express"
import {
  ListAgreemnetInprogressSchema,
  ListAgreemnetInprogress,
  DetailAgreemnetInprogress
} from "../../../controllers/lending/borrower/agreement"
import authorize from "../../../middlewares/authorize"

const router = express.Router()

router.post("/inprogress/list", authorize(), ListAgreemnetInprogressSchema, ListAgreemnetInprogress)
router.get("/inprogress/:agreement", authorize(), DetailAgreemnetInprogress)

export default router
