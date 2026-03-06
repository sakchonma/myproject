import express from "express"
import authorize from "../../middlewares/authorize"
import {
  CreateStakedSchema,
  CreateStaked,
  UpdateStakedSchema,
  UpdateStaked,
  ListStakedSchema,
  ListStaked,
  DetailStakedSchema,
  DetailStaked,
  SetPoolRewardSchema,
  SetPoolReward,
  SetWithdrawSchema,
  SetWithdraw,
  GetFees
} from "../../controllers/ownerStaked/ownerStaked"
const router = express.Router()
router.post("/create", authorize(), CreateStakedSchema, CreateStaked)
router.put("/update", authorize(), UpdateStakedSchema, UpdateStaked)
router.post("/list", authorize(), ListStakedSchema, ListStaked)
router.post("/detail", DetailStakedSchema, DetailStaked)
router.put("/setpoolreward", authorize(), SetPoolRewardSchema, SetPoolReward)
router.put("/setwithdraw", authorize(), SetWithdrawSchema, SetWithdraw)
router.get("/fees", GetFees)

export default router
