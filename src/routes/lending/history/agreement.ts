import express from "express"
import {
  ListHistoryAgreement,
  ListHistoryAgreementSchema
} from "../../../controllers/lending/history/agreement"
import authorize from "../../../middlewares/authorize"

const router = express.Router()

router.post("/list", authorize(), ListHistoryAgreementSchema, ListHistoryAgreement)

export default router
