import express from "express"
import authorize from "../../middlewares/authorize"
import {
  CreateIcoTeamAndAdvisorTempSchema,
  CreateIcoTeamAndAdvisorTemp,
  UpdateIcoTeamAndAdvisorTempSchema,
  UpdateIcoTeamAndAdvisorTemp,
  DeleteIcoTeamAndAdvisorTempSchema,
  DeleteIcoTeamAndAdvisorTemp,
  DetailIcoTeamAndAdvisorTempSchema,
  DetailIcoTeamAndAdvisorTemp,
  ListIcoTeamAndAdvisorTempSchema,
  ListIcoTeamAndAdvisorTemp,
  UpdateStatusIcoTeamAndAdvisorTempSchema,
  UpdateStatusIcoTeamAndAdvisorTemp
} from "../../controllers/ico/icoTeamAndAdvisorTemp"

const router = express.Router()
router.post("/create", authorize(), CreateIcoTeamAndAdvisorTempSchema, CreateIcoTeamAndAdvisorTemp)
router.put("/update", authorize(), UpdateIcoTeamAndAdvisorTempSchema, UpdateIcoTeamAndAdvisorTemp)
router.delete("/delete", authorize(), DeleteIcoTeamAndAdvisorTempSchema, DeleteIcoTeamAndAdvisorTemp)
router.post("/detail", authorize(), DetailIcoTeamAndAdvisorTempSchema, DetailIcoTeamAndAdvisorTemp)
router.post("/list", authorize(), ListIcoTeamAndAdvisorTempSchema, ListIcoTeamAndAdvisorTemp)
router.put("/updatestatus", authorize(), UpdateStatusIcoTeamAndAdvisorTempSchema, UpdateStatusIcoTeamAndAdvisorTemp)

export default router