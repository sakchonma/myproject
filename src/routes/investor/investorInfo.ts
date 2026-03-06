import express from "express"
import {
  CreateInvestorInfoSchema,
  CreateInvestorInfo,
  UpdateInvestorInfoSchema,
  UpdateInvestorInfo,
  DetailInvestorInfo
} from "../../controllers/investor/investorInfo"
import authorize from "../../middlewares/authorize"
import checkAuthorize from "../../middlewares/checkAuthorize"

const router = express.Router()

router.post("/create", authorize(), CreateInvestorInfoSchema, CreateInvestorInfo)
router.put("/update", authorize(), UpdateInvestorInfoSchema, UpdateInvestorInfo)
router.get("/detail", authorize(), DetailInvestorInfo)

export default router