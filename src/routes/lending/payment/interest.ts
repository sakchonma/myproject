import express from "express"
import {
  PayInterestSchema,
  PayInterest,
} from "../../../controllers/lending/payment/interest"
import authorize from "../../../middlewares/authorize"

const router = express.Router()

router.post("/", authorize(), PayInterestSchema, PayInterest)

export default router
