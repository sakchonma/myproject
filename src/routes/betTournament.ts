import express from "express"
import authorize from "../middlewares/authorize"
import {
  ListBetTourSchema,
  ListBetTour,
  ChooseTeamSchema,
  ChooseTeam,
  ListRewardBetSchema,
  ListRewardBet,
  GetDetailTournamentSchema,
  GetDetailTournament
} from "../controllers/betTournament"

const router = express.Router()
router.post("/list", ListBetTourSchema, ListBetTour)
router.post("/choose", authorize(), ChooseTeamSchema, ChooseTeam)
// router.post("/reward", authorize(), ListRewardBetSchema, ListRewardBet)
router.post("/detail", GetDetailTournamentSchema, GetDetailTournament)

export default router
