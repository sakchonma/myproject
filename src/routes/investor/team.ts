import express from "express"
import authorize from "../../middlewares/authorize"
import {
  ListTeamInvestor
} from "../../controllers/investor/team"

const router = express.Router()

router.get("/list", authorize(), ListTeamInvestor)

export default router