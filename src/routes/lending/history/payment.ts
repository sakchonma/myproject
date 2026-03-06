import express from "express"
import {
  ListHistoryPayment,
  ListHistoryPaymentSchema
} from "../../../controllers/lending/history/payment"
import authorize from "../../../middlewares/authorize"

const router = express.Router()

router.post("/list", authorize(), ListHistoryPaymentSchema, ListHistoryPayment)

export default router
