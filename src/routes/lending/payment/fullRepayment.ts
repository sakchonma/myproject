import express from "express"
import {
  FullRepaymentSchema,
  FullRepayment,
} from "../../../controllers/lending/payment/fullRepayment"
import authorize from "../../../middlewares/authorize"

const router = express.Router()

router.post("/", authorize(), FullRepaymentSchema, FullRepayment)

export default router
