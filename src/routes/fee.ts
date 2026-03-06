import express from "express"
import {
  GetFeeDetail,
  GetFeeDetailSchema
} from "../controllers/fee"

const router = express.Router()
router.post("/", GetFeeDetailSchema, GetFeeDetail)

export default router