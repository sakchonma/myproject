import express from "express"
import {
  ListTransactionTokenSchema,
  ListTransactionToken,
} from "../controllers/transactionToken"

const router = express.Router()
router.post("/listactive", ListTransactionTokenSchema, ListTransactionToken)

export default router
