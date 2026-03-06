import express from "express"
import authorize from "../../middlewares/authorize"
import {
  CreateInvestorEvent,
  CreateInvestorEventSchema,
  DetailInvestorEvent,
  DetailInvestorEventSchema,
  ListInvestorEvent,
  ListInvestorEventSchema,
  UpdateInvestorEvent,
  UpdateInvestorEventSchema
} from "../../controllers/investor/investorEvent"

const router = express.Router()

router.post("/create", authorize(), CreateInvestorEventSchema, CreateInvestorEvent)
router.put("/update", authorize(), UpdateInvestorEventSchema, UpdateInvestorEvent)
router.post("/list", authorize(), ListInvestorEventSchema, ListInvestorEvent)
router.post("/detail", authorize(), DetailInvestorEventSchema, DetailInvestorEvent)

export default router