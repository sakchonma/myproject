import express from "express"
import authorize from "../middlewares/authorize"
import {
  ListRewardSchema,
  ListReward,
  WithdrawRewardSchema,
  WithdrawReward,
  ListHistorySchema,
  ListHistory,
  DetailHistorySchema,
  DetailHistory
} from "../controllers/reward"

const router = express.Router()
router.post("/list", authorize(), ListRewardSchema, ListReward)
router.post("/withdraw", authorize(), WithdrawRewardSchema, WithdrawReward)
router.post("/history", authorize(), ListHistorySchema, ListHistory)
router.post("/detail", authorize(), DetailHistorySchema, DetailHistory)

export default router