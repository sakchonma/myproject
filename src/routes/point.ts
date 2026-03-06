import express from "express"
import authorize from "../middlewares/authorize"
import {
  ListPointHistorySchema,
  ListPointHistory,
} from "../controllers/point"

const router = express.Router()
router.post("/history/list", authorize(), ListPointHistorySchema, ListPointHistory)

export default router