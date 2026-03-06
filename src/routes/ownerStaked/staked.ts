import express from "express"
import checkAuthorize from "../../middlewares/checkAuthorize"
import authorize from "../../middlewares/authorize"
import {
  ListStakedSchema,
  ListStaked,
  DetailStakedSchema,
  DetailStaked,
  ListMyStakingSchema,
  ListMyStaking,
  DepositStakedSchema,
  DepositStaked,
  ListAllStakedSchema,
  ListAllStaked,
  DetailMyStakedSchema,
  DetailMyStaked,
  WithdrawMyStakedSchema,
  WithdrawMyStaked,
  ListStakedByProjectSchema,
  ListStakedByProject
} from "../../controllers/ownerStaked/staked"
const router = express.Router()
router.post("/list", checkAuthorize, ListStakedSchema, ListStaked)
router.post("/listall", checkAuthorize, ListAllStakedSchema, ListAllStaked)
router.post("/detail", DetailStakedSchema, DetailStaked)
router.post("/listmystaking", authorize(), ListMyStakingSchema, ListMyStaking)
router.post("/deposit", authorize(), DepositStakedSchema, DepositStaked)
router.post("/detail/mystaked", authorize(), DetailMyStakedSchema, DetailMyStaked)
router.post("/withdraw", authorize(), WithdrawMyStakedSchema, WithdrawMyStaked)
router.post("/project/list", ListStakedByProjectSchema, ListStakedByProject)

export default router
