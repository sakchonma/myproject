import express from "express"
import authorize from "../../middlewares/authorize"
import {
  ListInvestorProjectSchema,
  ListInvestorProject,
  DetailInvestorProject,
} from "../../controllers/investor/investorProject"

const router = express.Router()

router.post("/list", authorize(), ListInvestorProjectSchema, ListInvestorProject)
router.get("/detail/:id", authorize(), DetailInvestorProject)

export default router
