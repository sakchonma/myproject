import express from "express"
import {
  ListStakedSchema,
  ListStaked,
  DepositStakedSchema,
  DepositStaked,
  ListMyStakedSchema,
  ListMyStaked,
  DetailMyStakedUPOSchema,
  DetailMyStakedUPO,
  WithdrawMystakedUPOSchema,
  WithdrawMystakedUPO,
  GetCountMystaked
} from "../controllers/stakedUPO"
import authorize from "../middlewares/authorize"

const router = express.Router()
router.post("/list", ListStakedSchema, ListStaked)
router.post("/deposit", authorize(), DepositStakedSchema, DepositStaked)
router.post("/detail/mystaked", authorize(), DetailMyStakedUPOSchema, DetailMyStakedUPO)
router.post("/list/mystaking", authorize(), ListMyStakedSchema, ListMyStaked)
router.post("/withdraw", authorize(), WithdrawMystakedUPOSchema, WithdrawMystakedUPO)
router.get("/countmystaking", authorize(), GetCountMystaked)

export default router