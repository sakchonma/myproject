import express from "express"
import {
  ListFundraisingSchema,
  ListFundraising,
  ListInvestorInvestSchema,
  ListInvestorInvest,
  GetFundraisingProjectDetail
} from "../controllers/projectFundraising"

const router = express.Router()

router.post("/project/list", ListFundraisingSchema, ListFundraising)
router.post("/investor/invested/list", ListInvestorInvestSchema, ListInvestorInvest)
router.get("/project/:project", GetFundraisingProjectDetail)

export default router