import express from "express"
import authorizeAdmin from "../../../middlewares/authorizeAdmin"
import {
  ApproveIcoTeamAndAdvisorTempSchema,
  ApproveIcoTeamAndAdvisorTemp,
  DetailIcoTeamAndAdvisorTempSchema,
  DetailIcoTeamAndAdvisorTemp,
  ListIcoTeamAndAdvisorTempSchema,
  ListIcoTeamAndAdvisorTemp,
} from "../../../controllers/admin/ico/icoTeamAndAdvisorTemp"

const router = express.Router()
router.put("/approve", authorizeAdmin(), ApproveIcoTeamAndAdvisorTempSchema, ApproveIcoTeamAndAdvisorTemp)
router.post("/detail", authorizeAdmin(), DetailIcoTeamAndAdvisorTempSchema, DetailIcoTeamAndAdvisorTemp)
router.post("/list", authorizeAdmin(), ListIcoTeamAndAdvisorTempSchema, ListIcoTeamAndAdvisorTemp)

export default router
