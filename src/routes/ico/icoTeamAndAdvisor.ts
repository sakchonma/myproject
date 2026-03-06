import express from "express"
import {
  ListIcoTeamAndAdvisor,
  ListIcoTeamAndAdvisorSchema
} from "../../controllers/ico/icoTeamAndAdvisor"

const router = express.Router()
router.post("/list", ListIcoTeamAndAdvisorSchema, ListIcoTeamAndAdvisor)

export default router